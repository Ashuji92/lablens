import nodemailer from 'nodemailer';

export function isSmtpConfigured(): boolean {
  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  return user.length > 0 && pass.length > 0;
}

export async function sendOtpEmail(
  recipientEmail: string,
  otp: string,
  purpose: 'signup' | 'reset',
): Promise<boolean> {
  if (!isSmtpConfigured()) {
    return false;
  }

  const user = process.env.GMAIL_USER!.trim();
  const pass = process.env.GMAIL_APP_PASSWORD!.trim();

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user, pass },
  });

  const subject =
    purpose === 'signup'
      ? 'Lablens Partner Verification Code (6-Digit OTP)'
      : 'Lablens Partner Password Reset Code';

  const heading =
    purpose === 'signup'
      ? 'Verify Your Lablens Partner Account'
      : 'Reset Your Lablens Partner Password';

  const text = [
    `${heading}`,
    '',
    `Your 6-digit verification code is: ${otp}`,
    'This code expires in 10 minutes and allows up to 5 verification attempts.',
    '',
    'If you did not request this, please ignore this email.',
    '— Lablens Diagnostic & Partner Desk (lablens.online)',
  ].join('\n');

  const html = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a;">
      <p style="font-size: 13px; font-weight: 700; color: #0d9488; margin: 0 0 8px;">Lablens Partner Portal</p>
      <h2 style="font-size: 20px; margin: 0 0 12px;">${heading}</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px;">
        Enter the 6-digit verification code below to complete your request. This code expires in 10 minutes.
      </p>
      <div style="font-family: monospace; font-size: 28px; font-weight: 700; letter-spacing: 6px; text-align: center; padding: 16px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; color: #0f172a;">
        ${otp}
      </div>
      <p style="font-size: 12px; color: #64748b; margin: 20px 0 0;">
        If you did not initiate this request, you can safely ignore this message.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Lablens Partner Desk" <${user}>`,
    to: recipientEmail,
    subject,
    text,
    html,
  });

  return true;
}
