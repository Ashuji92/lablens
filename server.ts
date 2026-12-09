import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  generateSixDigitOtp,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type SessionClaims,
} from './src/lib/authCrypto.ts';
import { BLOG_POSTS } from './src/data/blog-posts.ts';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import {
  claimFirstRunWorkspace,
  createGooglePartnerUser,
  findUserByEmail,
  findUserById,
  isFirstRunSetupRequired,
  isInviteConfigured,
  markUserVerified,
  saveOtpRecord,
  updateUserPassword,
  upsertPendingUser,
  verifyOtpRecord,
  verifyPartnerInviteCode,
} from './server/store.ts';
import { getRatesForModel } from './server/sheets.ts';
import { isSmtpConfigured, sendOtpEmail } from './server/mailer.ts';
import type { PartnerRole, RateModel } from './src/types/lablens.ts';

const PORT = 3000;
const SESSION_COOKIE_NAME = 'lablens_session';
const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

interface GoogleCertCache {
  certs: Record<string, string>;
  expiresAt: number;
}
let googleCertCache: GoogleCertCache | null = null;

async function fetchGoogleCerts(): Promise<Record<string, string>> {
  if (googleCertCache && googleCertCache.expiresAt > Date.now()) {
    return googleCertCache.certs;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!resp.ok) {
    throw new Error('Unable to fetch Google public certificates');
  }
  const certs = (await resp.json()) as Record<string, string>;
  googleCertCache = {
    certs,
    expiresAt: Date.now() + 60 * 60 * 1000,
  };
  return certs;
}

async function verifyFirebaseIdToken(
  idToken: string,
): Promise<{ uid: string; email: string; name?: string; email_verified?: boolean } | null> {
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      email?: string;
      name?: string;
      email_verified?: boolean;
    };

    if (header.alg !== 'RS256' || !header.kid) return null;
    if (payload.aud !== firebaseConfig.projectId) return null;
    if (payload.iss !== `https://securetoken.google.com/${firebaseConfig.projectId}`) return null;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (!payload.sub || !payload.email || payload.email_verified !== true) return null;

    const certs = await fetchGoogleCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const valid = verifier.verify(cert, Buffer.from(parts[2], 'base64url'));
    if (!valid) return null;

    return {
      uid: payload.sub,
      email: payload.email,
      name: payload.name,
      email_verified: payload.email_verified,
    };
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function extractSessionClaims(req: Request): SessionClaims | null {
  const cookies = parseCookies(req);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken) {
    const claims = verifySessionToken(cookieToken, SESSION_SECRET);
    if (claims) return claims;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    const claims = verifySessionToken(bearer, SESSION_SECRET);
    if (claims) return claims;
  }
  return null;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    (process.env.APP_URL || '').startsWith('https://');

  // Emit HttpOnly; Secure; SameSite=None; Partitioned when served over HTTPS/iframe;
  // on local http://localhost (e.g. headless browser verification) omit Secure/Partitioned if plain HTTP
  if (isHttps) {
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  } else {
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    (process.env.APP_URL || '').startsWith('https://');

  if (isHttps) {
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      path: '/',
    });
  } else {
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });
  }
}

function verifyCsrfOrigin(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const xrw = req.headers['x-requested-with'];
  if (xrw === 'XMLHttpRequest' || xrw === 'LablensClient') {
    next();
    return;
  }
  const expectedHost = (req.headers['x-forwarded-host'] || req.headers.host || '').toString();
  const origin = req.headers.origin;
  if (origin && expectedHost) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host === expectedHost) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  res.status(403).json({ error: 'Invalid request origin' });
}

function requirePartnerAuth(req: Request, res: Response, next: NextFunction): void {
  const claims = extractSessionClaims(req);
  if (!claims) {
    res.status(401).json({ error: 'Authentication required to access B2B partner rates.' });
    return;
  }
  (req as Request & { partner?: SessionClaims }).partner = claims;
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function normalizeWhatsappNumber(): string {
  const digits = (process.env.WHATSAPP_LAB_NUMBER || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits : '919876543210';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Apply CSRF protection to mutating API routes
  app.use('/api', verifyCsrfOrigin);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public customer rates vs protected B2B partner rates
  app.get('/api/rates', async (req, res) => {
    const modelParam = String(req.query.model || 'customer').toLowerCase();
    if (modelParam !== 'customer' && modelParam !== 'doctor' && modelParam !== 'clinic') {
      res.status(400).json({ error: 'Invalid rate model specified.' });
      return;
    }

    const model = modelParam as RateModel;
    if (model === 'doctor' || model === 'clinic') {
      const claims = extractSessionClaims(req);
      if (!claims) {
        res.status(401).json({ error: 'Partner authentication required for B2B rates.' });
        return;
      }
    }

    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    try {
      const payload = await getRatesForModel(model, forceRefresh);
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'Failed to load diagnostic rates.' });
    }
  });

  // Session inspection
  app.get('/api/auth/me', (req, res) => {
    const claims = extractSessionClaims(req);
    const storedUser = claims ? findUserById(claims.uid) : undefined;
    res.json({
      authenticated: Boolean(claims && storedUser),
      user:
        claims && storedUser
          ? {
              id: storedUser.id,
              fullName: storedUser.fullName,
              clinicName: storedUser.clinicName,
              role: storedUser.role,
              email: storedUser.email,
              phone: storedUser.phone,
              isVerified: storedUser.isVerified,
              authProvider: storedUser.authProvider,
            }
          : null,
      setupRequired: isFirstRunSetupRequired(),
      inviteConfigured: isInviteConfigured(),
      smtpConfigured: isSmtpConfigured(),
      whatsappNumber: normalizeWhatsappNumber(),
    });
  });

  // One-time first-run workspace setup (locks permanently once claimed)
  app.post('/api/auth/bootstrap', (req, res) => {
    if (!isFirstRunSetupRequired()) {
      res.status(409).json({ error: 'Partner workspace is already configured.' });
      return;
    }

    const { inviteCode, fullName, clinicName, role, phone, email, password } = req.body || {};
    if (typeof inviteCode !== 'string' || inviteCode.trim().length < 4) {
      res.status(400).json({ error: 'Partner Invite Code must be at least 4 characters.' });
      return;
    }
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (role !== 'doctor' && role !== 'clinic') {
      res.status(400).json({ error: 'Role must be doctor or clinic.' });
      return;
    }
    if (typeof phone !== 'string' || phone.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    try {
      const user = claimFirstRunWorkspace({
        inviteCode: inviteCode.trim(),
        fullName: fullName.trim(),
        clinicName: typeof clinicName === 'string' && clinicName.trim() ? clinicName.trim() : null,
        role,
        email: email.trim(),
        phone: phone.trim(),
        passwordHash: hashPassword(password),
      });

      const token = signSessionToken(
        {
          uid: user.id,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          clinicName: user.clinicName,
        },
        SESSION_SECRET,
      );
      setSessionCookie(req, res, token);

      res.status(201).json({
        user: {
          id: user.id,
          fullName: user.fullName,
          clinicName: user.clinicName,
          role: user.role,
          email: user.email,
          phone: user.phone,
          isVerified: user.isVerified,
          authProvider: user.authProvider,
        },
      });
    } catch {
      res.status(409).json({ error: 'Partner workspace was already initialized.' });
    }
  });

  // Invite-only partner signup with 6-digit Gmail OTP
  app.post('/api/auth/signup', async (req, res) => {
    const { inviteCode, fullName, clinicName, role, phone, email, password } = req.body || {};

    if (!isInviteConfigured()) {
      res.status(503).json({
        error: 'Partner invite code has not been initialized yet. Complete First-Run Workspace Setup first.',
      });
      return;
    }

    if (typeof inviteCode !== 'string' || !verifyPartnerInviteCode(inviteCode)) {
      res.status(403).json({ error: 'Invalid Partner Invite Code. Access denied.' });
      return;
    }

    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (role !== 'doctor' && role !== 'clinic') {
      res.status(400).json({ error: 'Role must be doctor or clinic.' });
      return;
    }
    if (typeof phone !== 'string' || phone.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Valid phone number is required.' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    if (!isSmtpConfigured()) {
      res.status(503).json({
        error:
          'Gmail SMTP (GMAIL_USER & GMAIL_APP_PASSWORD) is not configured on the server to deliver verification OTPs. Configure SMTP in Secrets or use Google Sign-In.',
        code: 'SMTP_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const user = upsertPendingUser({
        fullName: fullName.trim(),
        clinicName: typeof clinicName === 'string' && clinicName.trim() ? clinicName.trim() : null,
        role,
        email: email.trim(),
        phone: phone.trim(),
        passwordHash: hashPassword(password),
      });

      const otp = generateSixDigitOtp();
      saveOtpRecord(user.email, otp, 'signup');
      await sendOtpEmail(user.email, otp, 'signup');

      res.json({
        ok: true,
        email: user.email,
        message: 'A 6-digit verification code has been sent to your email.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'EMAIL_EXISTS') {
        res.status(409).json({ error: 'An active partner account already exists for this email.' });
        return;
      }
      console.error('Signup error:', err);
      res.status(500).json({ error: 'Unable to send verification OTP. Check SMTP configuration.' });
    }
  });

  app.post('/api/auth/verify-otp', (req, res) => {
    const { email, otp, purpose } = req.body || {};
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      res.status(400).json({ error: 'Enter the 6-digit numeric verification code.' });
      return;
    }
    const otpPurpose = purpose === 'reset' ? 'reset' : 'signup';

    const check = verifyOtpRecord(email.trim(), otp.trim(), otpPurpose, otpPurpose === 'signup');
    if (!check.ok) {
      if (check.code === 'MAX_ATTEMPTS') {
        res.status(429).json({ error: 'Maximum OTP verification attempts exceeded. Request a new code.' });
        return;
      }
      if (check.code === 'EXPIRED') {
        res.status(400).json({ error: 'Verification code expired. Please request a new OTP.' });
        return;
      }
      res.status(400).json({ error: 'Invalid verification code.' });
      return;
    }

    if (otpPurpose === 'signup') {
      const verified = markUserVerified(email.trim());
      if (!verified) {
        res.status(404).json({ error: 'Partner account not found.' });
        return;
      }
      const token = signSessionToken(
        {
          uid: verified.id,
          email: verified.email,
          role: verified.role,
          fullName: verified.fullName,
          clinicName: verified.clinicName,
        },
        SESSION_SECRET,
      );
      setSessionCookie(req, res, token);
      res.json({
        ok: true,
        user: {
          id: verified.id,
          fullName: verified.fullName,
          clinicName: verified.clinicName,
          role: verified.role,
          email: verified.email,
          phone: verified.phone,
          isVerified: verified.isVerified,
          authProvider: verified.authProvider,
        },
      });
      return;
    }

    res.json({ ok: true });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !isValidEmail(email.trim()) || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = findUserByEmail(email.trim());
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (!user.isVerified) {
      res.status(403).json({
        error: 'Account email is not verified yet. Complete OTP verification first.',
        code: 'UNVERIFIED',
      });
      return;
    }

    const token = signSessionToken(
      {
        uid: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        clinicName: user.clinicName,
      },
      SESSION_SECRET,
    );
    setSessionCookie(req, res, token);

    res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        clinicName: user.clinicName,
        role: user.role,
        email: user.email,
        phone: user.phone,
        isVerified: user.isVerified,
        authProvider: user.authProvider,
      },
    });
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    const { email } = req.body || {};
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    if (!isSmtpConfigured()) {
      res.status(503).json({
        error: 'Gmail SMTP is not configured on the server for password reset OTP delivery.',
        code: 'SMTP_NOT_CONFIGURED',
      });
      return;
    }

    const user = findUserByEmail(email.trim());
    if (user && user.isVerified) {
      try {
        const otp = generateSixDigitOtp();
        saveOtpRecord(user.email, otp, 'reset');
        await sendOtpEmail(user.email, otp, 'reset');
      } catch (err) {
        console.error('Reset OTP error:', err);
        res.status(500).json({ error: 'Failed to send reset OTP email.' });
        return;
      }
    }

    // Generic response to avoid account enumeration
    res.json({
      ok: true,
      message: 'If a verified partner account exists for that email, a 6-digit reset OTP has been sent.',
    });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { email, otp, newPassword } = req.body || {};
    if (typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      res.status(400).json({ error: 'Enter the 6-digit OTP.' });
      return;
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }

    const check = verifyOtpRecord(email.trim(), otp.trim(), 'reset', true);
    if (!check.ok) {
      if (check.code === 'MAX_ATTEMPTS') {
        res.status(429).json({ error: 'Maximum OTP attempts reached. Request a new code.' });
        return;
      }
      res.status(400).json({ error: 'Invalid or expired reset code.' });
      return;
    }

    const updated = updateUserPassword(email.trim(), hashPassword(newPassword));
    if (!updated) {
      res.status(404).json({ error: 'Partner account not found.' });
      return;
    }

    res.json({ ok: true, message: 'Password updated successfully. You can now sign in.' });
  });

  // Google Sign-In partner session (verifies Firebase ID token + invite code on first partner onboarding)
  app.post('/api/auth/google-partner', async (req, res) => {
    const { idToken, inviteCode, role, clinicName, phone } = req.body || {};
    if (typeof idToken !== 'string' || !idToken.trim()) {
      res.status(400).json({ error: 'Firebase ID token is required.' });
      return;
    }

    const decoded = await verifyFirebaseIdToken(idToken.trim());
    if (!decoded) {
      res.status(401).json({ error: 'Invalid or expired Google sign-in token.' });
      return;
    }

    let user = findUserByEmail(decoded.email);
    if (!user) {
      if (!isInviteConfigured()) {
        res.status(503).json({
          error: 'Partner invite code is not configured yet. Complete First-Run Workspace Setup first.',
        });
        return;
      }
      if (typeof inviteCode !== 'string' || !verifyPartnerInviteCode(inviteCode)) {
        res.status(403).json({
          error: 'Partner Invite Code is required for first-time Google partner registration.',
          code: 'INVITE_REQUIRED',
        });
        return;
      }
      const partnerRole: PartnerRole = role === 'clinic' ? 'clinic' : 'doctor';
      user = createGooglePartnerUser({
        firebaseUid: decoded.uid,
        email: decoded.email,
        fullName: decoded.name || decoded.email.split('@')[0],
        clinicName: typeof clinicName === 'string' && clinicName.trim() ? clinicName.trim() : null,
        role: partnerRole,
        phone: typeof phone === 'string' && phone.trim() ? phone.trim() : '9876543210',
      });
    }

    const token = signSessionToken(
      {
        uid: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        clinicName: user.clinicName,
      },
      SESSION_SECRET,
    );
    setSessionCookie(req, res, token);

    res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        clinicName: user.clinicName,
        role: user.role,
        email: user.email,
        phone: user.phone,
        isVerified: user.isVerified,
        authProvider: user.authProvider,
      },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Protected summary endpoint example
  app.get('/api/partner/profile', requirePartnerAuth, (req, res) => {
    const partner = (req as Request & { partner?: SessionClaims }).partner!;
    res.json({ partner });
  });

  // SEO Metadata routes
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      (process.env.APP_URL || '').replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
    const body = [
      'User-agent: *',
      'Allow: /',
      'Allow: /offers',
      'Allow: /blog',
      'Allow: /about',
      'Allow: /contact',
      'Allow: /privacy-policy',
      'Allow: /terms',
      'Allow: /disclaimer',
      'Disallow: /calculator',
      'Disallow: /login',
      'Disallow: /signup',
      'Disallow: /api/',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n');
    res.type('text/plain').send(body);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      (process.env.APP_URL || '').replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/offers',
      '/blog',
      '/about',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/disclaimer',
    ];
    const blogPaths = BLOG_POSTS.map((post) => `/blog/${post.slug}`);
    const urls = [...staticPaths, ...blogPaths]
      .map(
        (route) =>
          `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${route === '/' ? '1.0' : route.startsWith('/blog/') ? '0.8' : '0.7'}</priority>\n  </url>`,
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Server-side guard on /calculator matching Next.js Middleware redirect behavior
  app.get(['/calculator', '/calculator/*'], (req, res, next) => {
    const claims = extractSessionClaims(req);
    if (!claims) {
      res.redirect(302, '/login?redirect=/calculator');
      return;
    }
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lablens server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Lablens server:', err);
  process.exit(1);
});
