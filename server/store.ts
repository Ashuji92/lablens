import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { hashSecret, verifySecret } from '../src/lib/authCrypto.ts';
import type { PartnerRole } from '../src/types/lablens.ts';

export interface StoredUser {
  id: string;
  fullName: string;
  clinicName: string | null;
  role: PartnerRole;
  email: string;
  phone: string;
  passwordHash: string | null;
  isVerified: boolean;
  authProvider: 'email' | 'google';
  firebaseUid?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredOtp {
  id: string;
  email: string;
  otpHash: string;
  purpose: 'signup' | 'reset';
  expiresAt: string;
  attempts: number;
  createdAt: string;
}

interface StoreData {
  claimedInviteHash: string | null;
  users: StoredUser[];
  otps: StoredOtp[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'lablens-store.json');

function ensureStoreFile(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = { claimedInviteHash: null, users: [], otps: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      claimedInviteHash: parsed.claimedInviteHash ?? null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      otps: Array.isArray(parsed.otps) ? parsed.otps : [],
    };
  } catch {
    return { claimedInviteHash: null, users: [], otps: [] };
  }
}

function writeStoreData(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function isInviteConfigured(): boolean {
  if (process.env.PARTNER_INVITE_CODE && process.env.PARTNER_INVITE_CODE.trim().length > 0) {
    return true;
  }
  const data = ensureStoreFile();
  return Boolean(data.claimedInviteHash);
}

export function isFirstRunSetupRequired(): boolean {
  if (process.env.PARTNER_INVITE_CODE && process.env.PARTNER_INVITE_CODE.trim().length > 0) {
    return false;
  }
  const data = ensureStoreFile();
  return !data.claimedInviteHash && data.users.length === 0;
}

export function verifyPartnerInviteCode(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;

  const envCode = (process.env.PARTNER_INVITE_CODE || '').trim();
  if (envCode.length > 0) {
    const a = crypto.createHash('sha256').update(trimmed).digest();
    const b = crypto.createHash('sha256').update(envCode).digest();
    return crypto.timingSafeEqual(a, b);
  }

  const data = ensureStoreFile();
  if (!data.claimedInviteHash) return false;
  return verifySecret(trimmed, data.claimedInviteHash);
}

export function claimFirstRunWorkspace(params: {
  inviteCode: string;
  fullName: string;
  clinicName: string | null;
  role: PartnerRole;
  email: string;
  phone: string;
  passwordHash: string;
}): StoredUser {
  const data = ensureStoreFile();
  if ((process.env.PARTNER_INVITE_CODE || '').trim().length > 0 || data.claimedInviteHash || data.users.length > 0) {
    throw new Error('ALREADY_CONFIGURED');
  }

  const now = new Date().toISOString();
  const user: StoredUser = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    fullName: params.fullName,
    clinicName: params.clinicName,
    role: params.role,
    email: params.email.toLowerCase(),
    phone: params.phone,
    passwordHash: params.passwordHash,
    isVerified: true,
    authProvider: 'email',
    createdAt: now,
    updatedAt: now,
  };

  data.claimedInviteHash = hashSecret(params.inviteCode.trim());
  data.users.push(user);
  writeStoreData(data);
  return user;
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  const data = ensureStoreFile();
  return data.users.find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(id: string): StoredUser | undefined {
  const data = ensureStoreFile();
  return data.users.find((u) => u.id === id);
}

export function upsertPendingUser(params: {
  fullName: string;
  clinicName: string | null;
  role: PartnerRole;
  email: string;
  phone: string;
  passwordHash: string;
}): StoredUser {
  const data = ensureStoreFile();
  const normalized = params.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const existingIdx = data.users.findIndex((u) => u.email.toLowerCase() === normalized);

  if (existingIdx >= 0) {
    const existing = data.users[existingIdx];
    if (existing.isVerified) {
      throw new Error('EMAIL_EXISTS');
    }
    const updated: StoredUser = {
      ...existing,
      fullName: params.fullName,
      clinicName: params.clinicName,
      role: params.role,
      phone: params.phone,
      passwordHash: params.passwordHash,
      updatedAt: now,
    };
    data.users[existingIdx] = updated;
    writeStoreData(data);
    return updated;
  }

  const created: StoredUser = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    fullName: params.fullName,
    clinicName: params.clinicName,
    role: params.role,
    email: normalized,
    phone: params.phone,
    passwordHash: params.passwordHash,
    isVerified: false,
    authProvider: 'email',
    createdAt: now,
    updatedAt: now,
  };
  data.users.push(created);
  writeStoreData(data);
  return created;
}

export function createGooglePartnerUser(params: {
  firebaseUid: string;
  email: string;
  fullName: string;
  clinicName: string | null;
  role: PartnerRole;
  phone: string;
}): StoredUser {
  const data = ensureStoreFile();
  const normalized = params.email.trim().toLowerCase();
  const now = new Date().toISOString();
  const existingIdx = data.users.findIndex((u) => u.email.toLowerCase() === normalized);
  if (existingIdx >= 0) {
    const updated: StoredUser = {
      ...data.users[existingIdx],
      isVerified: true,
      firebaseUid: params.firebaseUid,
      updatedAt: now,
    };
    data.users[existingIdx] = updated;
    writeStoreData(data);
    return updated;
  }

  const created: StoredUser = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    fullName: params.fullName,
    clinicName: params.clinicName,
    role: params.role,
    email: normalized,
    phone: params.phone,
    passwordHash: null,
    isVerified: true,
    authProvider: 'google',
    firebaseUid: params.firebaseUid,
    createdAt: now,
    updatedAt: now,
  };
  data.users.push(created);
  writeStoreData(data);
  return created;
}

export function markUserVerified(email: string): StoredUser | null {
  const data = ensureStoreFile();
  const normalized = email.trim().toLowerCase();
  const idx = data.users.findIndex((u) => u.email.toLowerCase() === normalized);
  if (idx < 0) return null;
  data.users[idx] = {
    ...data.users[idx],
    isVerified: true,
    updatedAt: new Date().toISOString(),
  };
  writeStoreData(data);
  return data.users[idx];
}

export function updateUserPassword(email: string, passwordHash: string): boolean {
  const data = ensureStoreFile();
  const normalized = email.trim().toLowerCase();
  const idx = data.users.findIndex((u) => u.email.toLowerCase() === normalized);
  if (idx < 0) return false;
  data.users[idx] = {
    ...data.users[idx],
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  writeStoreData(data);
  return true;
}

export function saveOtpRecord(email: string, otp: string, purpose: 'signup' | 'reset'): StoredOtp {
  const data = ensureStoreFile();
  const normalized = email.trim().toLowerCase();
  // Remove previous OTPs for same email & purpose
  data.otps = data.otps.filter(
    (item) => !(item.email.toLowerCase() === normalized && item.purpose === purpose),
  );

  const now = new Date();
  const expires = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes
  const record: StoredOtp = {
    id: `otp_${crypto.randomBytes(6).toString('hex')}`,
    email: normalized,
    otpHash: hashSecret(otp),
    purpose,
    expiresAt: expires.toISOString(),
    attempts: 0,
    createdAt: now.toISOString(),
  };
  data.otps.push(record);
  writeStoreData(data);
  return record;
}

export function verifyOtpRecord(
  email: string,
  otp: string,
  purpose: 'signup' | 'reset',
  consumeOnSuccess = true,
): { ok: true } | { ok: false; code: 'NOT_FOUND' | 'EXPIRED' | 'MAX_ATTEMPTS' | 'INVALID' } {
  const data = ensureStoreFile();
  const normalized = email.trim().toLowerCase();
  const idx = data.otps.findIndex(
    (item) => item.email.toLowerCase() === normalized && item.purpose === purpose,
  );
  if (idx < 0) return { ok: false, code: 'NOT_FOUND' };

  const record = data.otps[idx];
  if (Date.now() > new Date(record.expiresAt).getTime()) {
    data.otps.splice(idx, 1);
    writeStoreData(data);
    return { ok: false, code: 'EXPIRED' };
  }

  if (record.attempts >= 5) {
    return { ok: false, code: 'MAX_ATTEMPTS' };
  }

  const matched = verifySecret(otp.trim(), record.otpHash);
  if (!matched) {
    data.otps[idx] = { ...record, attempts: record.attempts + 1 };
    writeStoreData(data);
    return { ok: false, code: 'INVALID' };
  }

  if (consumeOnSuccess) {
    data.otps.splice(idx, 1);
    writeStoreData(data);
  }
  return { ok: true };
}
