import type { AuthSessionState, PartnerRole, RateModel, RatesPayload } from '../types/lablens';

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers || {});
  headers.set('X-Requested-With', 'LablensClient');
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = (await response.json().catch(() => ({}))) as T & { error?: string; code?: string };
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`) as Error & {
      status?: number;
      code?: string;
    };
    err.status = response.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

export async function fetchSessionState(): Promise<AuthSessionState> {
  return apiFetch<AuthSessionState>('/api/auth/me');
}

export async function fetchRates(model: RateModel, refresh = false): Promise<RatesPayload> {
  const query = new URLSearchParams({ model });
  if (refresh) query.set('refresh', '1');
  return apiFetch<RatesPayload>(`/api/rates?${query.toString()}`);
}

export async function bootstrapWorkspace(payload: {
  inviteCode: string;
  fullName: string;
  clinicName?: string;
  role: PartnerRole;
  phone: string;
  email: string;
  password: string;
}) {
  return apiFetch<{ user: AuthSessionState['user'] }>('/api/auth/bootstrap', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function signupPartner(payload: {
  inviteCode: string;
  fullName: string;
  clinicName?: string;
  role: PartnerRole;
  phone: string;
  email: string;
  password: string;
}) {
  return apiFetch<{ ok: boolean; email: string; message: string }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifySignupOtp(payload: { email: string; otp: string }) {
  return apiFetch<{ ok: boolean; user: AuthSessionState['user'] }>('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ ...payload, purpose: 'signup' }),
  });
}

export async function loginPartner(payload: { email: string; password: string }) {
  return apiFetch<{ user: AuthSessionState['user'] }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestPasswordResetOtp(email: string) {
  return apiFetch<{ ok: boolean; message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordWithOtp(payload: {
  email: string;
  otp: string;
  newPassword: string;
}) {
  return apiFetch<{ ok: boolean; message: string }>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function exchangeGooglePartnerSession(payload: {
  idToken: string;
  inviteCode?: string;
  role?: PartnerRole;
  clinicName?: string;
  phone?: string;
}) {
  return apiFetch<{ user: AuthSessionState['user'] }>('/api/auth/google-partner', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logoutServerSession(): Promise<void> {
  await apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export async function clearAllClientCaches(): Promise<void> {
  try {
    localStorage.clear();
  } catch {}
  try {
    sessionStorage.clear();
  } catch {}
  try {
    if (document.cookie) {
      for (const item of document.cookie.split(';')) {
        const eqPos = item.indexOf('=');
        const name = (eqPos > -1 ? item.slice(0, eqPos) : item).trim();
        if (name) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        }
      }
    }
  } catch {}
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {}
}
