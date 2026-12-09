import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldAlert, UserPlus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { signupPartner, verifySignupOtp } from '../lib/api';
import type { PartnerRole } from '../types/lablens';

export function SignupPage() {
  const { session, loadingSession, setAuthenticatedUser, refreshSession } = useAppContext();
  const navigate = useNavigate();

  const [inviteCode, setInviteCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<PartnerRole>('doctor');
  const [clinicName, setClinicName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Invite-Only Partner Registration — Lablens';
  }, []);

  useEffect(() => {
    if (!loadingSession && session.authenticated) {
      navigate('/calculator', { replace: true });
    }
  }, [loadingSession, session.authenticated, navigate]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const resp = await signupPartner({
        inviteCode,
        fullName,
        clinicName,
        role,
        phone,
        email,
        password,
      });
      setNotice(resp.message);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const resp = await verifySignupOtp({ email, otp });
      setAuthenticatedUser(resp.user);
      await refreshSession();
      navigate('/calculator', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          Invite-Only Partner Onboarding
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Register B2B Partner Account
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Requires an authorized Lablens Partner Invite Code and 6-digit email OTP verification.
        </p>
      </div>

      {session.setupRequired && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            Partner Invite Code has not been configured yet.{' '}
            <Link to="/login" className="font-semibold underline">
              Complete First-Run Workspace Setup on /login
            </Link>{' '}
            before onboarding additional partners.
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        {error && (
          <div role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 p-3 text-xs text-teal-800 dark:text-teal-300">
            {notice}
          </div>
        )}

        {step === 'form' ? (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="signup-invite" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Partner Invite Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="signup-invite"
                  type="text"
                  required
                  placeholder="Enter secret partner invite code"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                Partner Tier
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRole('doctor')}
                  className={`py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors ${
                    role === 'doctor'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Referring Doctor
                </button>
                <button
                  type="button"
                  onClick={() => setRole('clinic')}
                  className={`py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors ${
                    role === 'clinic'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Partner Clinic
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  placeholder="Dr. Vikram Nair"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>

              <div>
                <label htmlFor="signup-clinic" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Clinic / Lab Name
                </label>
                <input
                  id="signup-clinic"
                  type="text"
                  placeholder="City Diagnostic Point"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="signup-phone" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  required
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label htmlFor="signup-email" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  placeholder="doctor@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                Password (min 8 characters)
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Sending OTP...' : 'Send 6-Digit Verification OTP'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Enter 6-Digit Verification OTP
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              We sent a 6-digit code to <span className="font-semibold">{email}</span>. Enter it below within 10 minutes.
            </p>
            <div>
              <label htmlFor="signup-otp" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                6-Digit OTP
              </label>
              <input
                id="signup-otp"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                required
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-3 py-2.5 text-base font-mono-tabular tracking-widest rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
              >
                {submitting ? 'Verifying...' : 'Verify & Activate Account'}
              </button>
              <button
                type="button"
                onClick={() => setStep('form')}
                className="px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                Back
              </button>
            </div>
          </form>
        )}

        <p className="text-xs text-center text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
}
