'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Locale, PublicUser, StudioTheme } from '@am/shared';
import { messages, type MessageKey } from '@/lib/messages';
import OfflineSupport from '@/components/OfflineSupport';

type ThemeContextValue = { theme: StudioTheme; setTheme: (theme: StudioTheme) => void; toggleTheme: () => void };
type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void; toggleLocale: () => void; t: (key: MessageKey) => string };
type AuthContextValue = {
  user: PublicUser | null;
  status: 'loading' | 'ready';
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (changes: { name?: string; preferredLocale?: Locale; theme?: StudioTheme }) => Promise<void>;
  refreshUser: () => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const LocaleContext = createContext<LocaleContextValue | null>(null);
const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredValue<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
  if (typeof window === 'undefined') return fallback;
  const value = window.localStorage.getItem(key);
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<StudioTheme>('paper');

  useEffect(() => {
    setThemeState(readStoredValue('am-studio-theme', 'paper', ['paper', 'night'] as const));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === 'night' ? 'dark' : 'light';
    window.localStorage.setItem('am-studio-theme', theme);
  }, [theme]);

  const setTheme = useCallback((next: StudioTheme) => setThemeState(next), []);
  const toggleTheme = useCallback(() => setThemeState((current) => current === 'paper' ? 'night' : 'paper'), []);
  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('bn');

  useEffect(() => {
    setLocaleState(readStoredValue('am-studio-locale', 'bn', ['bn', 'en'] as const));
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem('am-studio-locale', locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const toggleLocale = useCallback(() => setLocaleState((current) => current === 'bn' ? 'en' : 'bn'), []);
  const t = useCallback((key: MessageKey) => messages[locale][key], [locale]);
  const value = useMemo(() => ({ locale, setLocale, toggleLocale, t }), [locale, setLocale, toggleLocale, t]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready'>('loading');
  const { setTheme } = useThemeContext();
  const { setLocale } = useLocaleContext();

  const refreshUser = useCallback(async () => {
    let response = await fetch('/api/v1/auth/me', { credentials: 'same-origin', cache: 'no-store' });
    if (response.status === 401) {
      const refreshResponse = await fetch('/api/v1/auth/refresh', { method: 'POST', credentials: 'same-origin' });
      if (refreshResponse.ok) response = await fetch('/api/v1/auth/me', { credentials: 'same-origin', cache: 'no-store' });
    }
    if (!response.ok) {
      setUser(null);
      return;
    }
    const data = await response.json() as { user: PublicUser };
    setUser(data.user);
    window.dispatchEvent(new Event('am-auth-updated'));
  }, []);

  useEffect(() => {
    let active = true;
    void refreshUser().catch(() => { if (active) setUser(null); }).finally(() => { if (active) setStatus('ready'); });
    return () => { active = false; };
  }, [refreshUser]);

  useEffect(() => {
    if (!user) return;
    setTheme(user.theme || 'paper');
    setLocale(user.preferredLocale || 'bn');
  }, [user, setLocale, setTheme]);

  const submitAuth = useCallback(async (endpoint: 'login' | 'register', payload: Record<string, string>) => {
    const response = await fetch(`/api/v1/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    const data = await response.json() as { user?: PublicUser; error?: string };
    if (!response.ok || !data.user) throw new Error(data.error || 'অ্যাকাউন্টে প্রবেশ করা যায়নি।');
    setUser(data.user);
    window.dispatchEvent(new Event('am-auth-updated'));
  }, []);

  const login = useCallback((email: string, password: string) => submitAuth('login', { email, password }), [submitAuth]);
  const register = useCallback((name: string, email: string, password: string) => submitAuth('register', { name, email, password }), [submitAuth]);

  const logout = useCallback(async () => {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'same-origin' });
    setUser(null);
    window.dispatchEvent(new Event('am-auth-updated'));
  }, []);

  const updateProfile = useCallback(async (changes: { name?: string; preferredLocale?: Locale; theme?: StudioTheme }) => {
    const response = await fetch('/api/v1/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(changes),
    });
    const data = await response.json() as { user?: PublicUser; error?: string };
    if (!response.ok || !data.user) throw new Error(data.error || 'প্রোফাইল আপডেট করা যায়নি।');
    setUser(data.user);
  }, []);

  const value = useMemo(() => ({ user, status, login, register, logout, updateProfile, refreshUser }), [user, status, login, register, logout, updateProfile, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useThemeContext() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside Providers.');
  return value;
}

function useLocaleContext() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside Providers.');
  return value;
}

export function useTheme() { return useThemeContext(); }
export function useI18n() { return useLocaleContext(); }
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside Providers.');
  return value;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <ThemeProvider>
        <AuthProvider>{children}<OfflineSupport/></AuthProvider>
      </ThemeProvider>
    </LocaleProvider>
  );
}
