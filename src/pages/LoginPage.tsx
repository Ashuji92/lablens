import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { signInWithPopup } from 'firebase/auth';
import { KeyRound, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  bootstrapWorkspace,
  exchangeGooglePartnerSession,
  loginPartner,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
} from '../lib/api';
import { auth, googleAuthProvider, syncPartnerProfileToFirestore } from '../lib/firebase';
import type { PartnerRole } from '../types/lablens';

type AuthView = 'signin' | 'forgot' | 'reset_otp' | 'google_invite';

export function LoginPage() {
  const { session, loadingSession, setAuthenticatedUser, refreshSession } = useAppContext();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/calculator';

  const [view, setView] = useState<AuthView>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // First-run workspace setup fields (shown only when setupRequired === true)
  const [setupInvite, setSetupInvite] = useState('');
  const [setupName, setSetupName] = useState('');
  const [setupClinic, setSetupClinic] = useState('');
  const [setupRole, setSetupRole] = useState<PartnerRole>('doctor');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');

  // Pending Google ID token if first-time invite code is needed
  const [pendingGoogleToken, setPendingGoogleToken] = useState<string | null>(null);
  const [googleInviteCode, setGoogleInviteCode] = useState('');
  const [googleRole, setGoogleRole] = useState<PartnerRole>('doctor');
  const [googleClinic, setGoogleClinic] = useState('');
  const [googlePhone, setGooglePhone] = useState('');

  useEffect(() => {
    document.title = 'Partner Sign In — Lablens B2B Portal';
  }, []);

  useEffect(() => {
    if (!loadingSession && session.authenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [loadingSession, session.authenticated, navigate, redirectTarget]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const result = await loginPartner({ email, password });
      setAuthenticatedUser(result.user);
      await refreshSession();
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const result = await bootstrapWorkspace({
        inviteCode: setupInvite,
        fullName: setupName,
        clinicName: setupClinic,
        role: setupRole,
        phone: setupPhone,
        email: setupEmail,
        password: setupPassword,
      });
      setAuthenticatedUser(result.user);
      await refreshSession();
      navigate('/calculator', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Workspace setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const resp = await requestPasswordResetOtp(email);
      setNotice(resp.message);
      setView('reset_otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const resp = await resetPasswordWithOtp({ email, otp, newPassword });
      setNotice(resp.message);
      setOtp('');
      setNewPassword('');
      setView('signin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await cred.user.getIdToken();
      try {
        const res = await exchangeGooglePartnerSession({ idToken });
        setAuthenticatedUser(res.user);
        await syncPartnerProfileToFirestore({
          uid: cred.user.uid,
          fullName: res.user?.fullName || cred.user.displayName || 'Partner',
          clinicName: res.user?.clinicName || '',
          role: res.user?.role || 'doctor',
          phone: res.user?.phone || '9876543210',
          email: cred.user.email || '',
        });
        await refreshSession();
        navigate(redirectTarget, { replace: true });
      } catch (apiErr) {
        const typed = apiErr as Error & { code?: string };
        if (typed.code === 'INVITE_REQUIRED') {
          setPendingGoogleToken(idToken);
          setView('google_invite');
        } else {
          throw apiErr;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteGoogleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingGoogleToken) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await exchangeGooglePartnerSession({
        idToken: pendingGoogleToken,
        inviteCode: googleInviteCode,
        role: googleRole,
        clinicName: googleClinic,
        phone: googlePhone,
      });
      if (auth.currentUser) {
        await syncPartnerProfileToFirestore({
          uid: auth.currentUser.uid,
          fullName: res.user?.fullName || auth.currentUser.displayName || 'Partner',
          clinicName: googleClinic,
          role: googleRole,
          phone: googlePhone || '9876543210',
          email: auth.currentUser.email || '',
        });
      }
      setAuthenticatedUser(res.user);
      await refreshSession();
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify invite code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Context */}
        <div className="md:col-span-5 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              Protected B2B Partner Access
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Doctor &amp; Clinic Rate Portal
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign in with your verified partner credentials to access live Doctor B2B and Clinic Slab calculators, margin summaries, and printable patient estimates.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              Invite-Only B2B Confidentiality
            </p>
            <p>
              B2B diagnostic slabs are restricted exclusively to onboarded clinicians and partner collection centers.
            </p>
          </div>
        </div>

        {/* Right Auth Panel */}
        <div className="md:col-span-7 space-y-6">
          {session.setupRequired ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  First-Run Workspace Setup
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Initialize Partner Invite Code &amp; First Account
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Set your secret Partner Invite Code (used to authorize future /signup registrations) and create your primary verified partner login.
                </p>
              </div>

              {error && (
                <div role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleBootstrap} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="setup-invite" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Set Partner Invite Code
                    </label>
                    <input
                      id="setup-invite"
                      type="text"
                      required
                      placeholder="e.g. LABLENS-PARTNER-26"
                      value={setupInvite}
                      onChange={(e) => setSetupInvite(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Default Partner Role
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setSetupRole('doctor')}
                        className={`py-1.5 text-xs font-semibold rounded-md ${
                          setupRole === 'doctor'
                            ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Doctor
                      </button>
                      <button
                        type="button"
                        onClick={() => setSetupRole('clinic')}
                        className={`py-1.5 text-xs font-semibold rounded-md ${
                          setupRole === 'clinic'
                            ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Clinic
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="setup-name" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      id="setup-name"
                      type="text"
                      required
                      placeholder="Dr. Ananya Rao"
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label htmlFor="setup-clinic" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Clinic / Center Name
                    </label>
                    <input
                      id="setup-clinic"
                      type="text"
                      placeholder="MedTrust Clinic"
                      value={setupClinic}
                      onChange={(e) => setSetupClinic(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="setup-phone" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Phone Number
                    </label>
                    <input
                      id="setup-phone"
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={setupPhone}
                      onChange={(e) => setSetupPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label htmlFor="setup-email" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Partner Email
                    </label>
                    <input
                      id="setup-email"
                      type="email"
                      required
                      placeholder="doctor@clinic.com"
                      value={setupEmail}
                      onChange={(e) => setSetupEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="setup-password" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    Password (min 8 characters)
                  </label>
                  <input
                    id="setup-password"
                    type="password"
                    required
                    minLength={8}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{submitting ? 'Initializing...' : 'Save Invite Code & Enter Calculator'}</span>
                </button>
              </form>
            </div>
          ) : (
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

              {view === 'signin' && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Partner Sign In
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setNotice(null);
                        setView('forgot');
                      }}
                      className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label htmlFor="login-email" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="partner@clinic.com"
                          className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="login-password" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-password"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                    >
                      {submitting ? 'Signing In...' : 'Sign In to Calculator'}
                    </button>
                  </form>

                  <div className="relative flex py-1 items-center">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                    <span className="shrink mx-3 text-xs text-slate-400">or</span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={submitting}
                    className="w-full py-2.5 px-4 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 transition-colors"
                  >
                    Continue with Google Partner Account
                  </button>

                  <p className="text-xs text-center text-slate-500 dark:text-slate-400 pt-1">
                    New partner with an invite code?{' '}
                    <Link to="/signup" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
                      Activate Partner Account
                    </Link>
                  </p>
                </>
              )}

              {view === 'forgot' && (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Reset Partner Password
                    </h2>
                    <button
                      type="button"
                      onClick={() => setView('signin')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      Back to Sign In
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Enter your registered email address to receive a 6-digit password reset OTP.
                  </p>
                  <div>
                    <label htmlFor="reset-email" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Registered Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                  >
                    {submitting ? 'Sending OTP...' : 'Send 6-Digit Reset OTP'}
                  </button>
                </form>
              )}

              {view === 'reset_otp' && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Verify OTP &amp; Set Password
                    </h2>
                    <button
                      type="button"
                      onClick={() => setView('signin')}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                  </div>
                  <div>
                    <label htmlFor="reset-otp-code" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      6-Digit Email OTP
                    </label>
                    <input
                      id="reset-otp-code"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      required
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-mono-tabular rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label htmlFor="reset-new-pw" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      New Password (min 8 chars)
                    </label>
                    <input
                      id="reset-new-pw"
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                  >
                    {submitting ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              )}

              {view === 'google_invite' && (
                <form onSubmit={handleCompleteGoogleInvite} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Complete Partner Onboarding
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingGoogleToken(null);
                        setView('signin');
                      }}
                      className="text-xs font-semibold text-slate-500"
                    >
                      Cancel
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Enter your Lablens Partner Invite Code to activate B2B access for your Google account.
                  </p>
                  <div>
                    <label htmlFor="google-invite-input" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Partner Invite Code
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="google-invite-input"
                        type="text"
                        required
                        value={googleInviteCode}
                        onChange={(e) => setGoogleInviteCode(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                        Role
                      </span>
                      <select
                        value={googleRole}
                        onChange={(e) => setGoogleRole(e.target.value as PartnerRole)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                      >
                        <option value="doctor">Doctor</option>
                        <option value="clinic">Clinic</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="google-phone" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                        Phone
                      </label>
                      <input
                        id="google-phone"
                        type="tel"
                        required
                        value={googlePhone}
                        onChange={(e) => setGooglePhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="google-clinic" className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Clinic Name (Optional)
                    </label>
                    <input
                      id="google-clinic"
                      type="text"
                      value={googleClinic}
                      onChange={(e) => setGoogleClinic(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                  >
                    {submitting ? 'Verifying...' : 'Activate Partner Account'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
