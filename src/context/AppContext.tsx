import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { clearAllClientCaches, fetchSessionState, logoutServerSession } from '../lib/api';
import { auth } from '../lib/firebase';
import type { AuthSessionState, PartnerUser } from '../types/lablens';

type ThemeMode = 'light' | 'dark';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  session: AuthSessionState;
  loadingSession: boolean;
  refreshSession: () => Promise<void>;
  setAuthenticatedUser: (user: PartnerUser | null) => void;
  hardLogout: () => Promise<void>;
}

const DEFAULT_SESSION: AuthSessionState = {
  authenticated: false,
  user: null,
  setupRequired: false,
  inviteConfigured: true,
  smtpConfigured: false,
  whatsappNumber: '919876543210',
};

const AppContext = createContext<AppContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('lablens_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {}
  return 'light';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [session, setSession] = useState<AuthSessionState>(DEFAULT_SESSION);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('lablens_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const next = await fetchSessionState();
      setSession(next);
    } catch {
      setSession((prev) => ({ ...prev, authenticated: false, user: null }));
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const setAuthenticatedUser = useCallback((user: PartnerUser | null) => {
    setSession((prev) => ({
      ...prev,
      authenticated: Boolean(user),
      user,
      setupRequired: user ? false : prev.setupRequired,
      inviteConfigured: user ? true : prev.inviteConfigured,
    }));
  }, []);

  const hardLogout = useCallback(async () => {
    try {
      await logoutServerSession();
    } catch {}
    try {
      await signOut(auth);
    } catch {}
    await clearAllClientCaches();
    setSession((prev) => ({ ...prev, authenticated: false, user: null }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        session,
        loadingSession,
        refreshSession,
        setAuthenticatedUser,
        hardLogout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
