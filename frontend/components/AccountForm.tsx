'use client';

import { useState, type FormEvent } from 'react';
import { useAuth, useI18n } from '@/components/Providers';
import { StudioIcon } from '@/components/StudioIcon';

export default function AccountForm() {
  const { login, register } = useAuth();
  const { t, locale } = useI18n();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    if (mode === 'register' && password !== confirmPassword) {
      setMessage(locale === 'bn' ? 'দুটি পাসওয়ার্ড মিলছে না।' : 'The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') await register(name, email, password);
      else await login(email, password);
      setMessage(locale === 'bn' ? 'স্বাগতম! তোমার স্টুডিও প্রস্তুত।' : 'Welcome in. Your studio is ready.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (locale === 'bn' ? 'আবার চেষ্টা করো।' : 'Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-layout">
      <div className="account-intro">
        <div className="eyebrow"><span className="eyebrow-mark" /> {t('eyebrow')}</div>
        <h1>{locale === 'bn' ? 'তোমার সৃজনের জায়গাটা তৈরি করো।' : 'Make room for your imagination.'}</h1>
        <p>{t('accountSubtitle')}</p>
        <div className="account-illustration paper-grain">
          <div className="account-illustration-stamp">AM<br /><small>STUDIO</small></div>
          <div className="account-pencil" />
          <div className="account-illustration-note">{locale === 'bn' ? 'আজ একটু আঁকা হোক।' : 'A little art, every day.'}</div>
        </div>
      </div>
      <div className="account-card paper-grain">
        <div className="account-card-top"><span className="eyebrow">AM / MEMBER DESK</span><span className="account-card-mark"><StudioIcon name="feather" size={18} /></span></div>
        <h2>{mode === 'register' ? t('createAccount') : t('welcomeBack')}</h2>
        <p>{t('accountSubtitle')}</p>
        <div className="account-tabs" role="tablist" aria-label="Account action">
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setMessage(''); }}>{t('createAccount')}</button>
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMessage(''); }}>{t('signInAction')}</button>
        </div>
        <form onSubmit={handleSubmit} className="account-form">
          {mode === 'register' && <label>{t('name')}<input autoComplete="name" required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder={locale === 'bn' ? 'যেমন: আয়েশা রহমান' : 'e.g. Ayesha Rahman'} /></label>}
          <label>{t('email')}<input autoComplete="email" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          <label>{t('password')}<span className="password-field"><input autoComplete={mode === 'register' ? 'new-password' : 'current-password'} type={showPassword ? 'text' : 'password'} required minLength={8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('passwordHint')} /><button type="button" className="password-visibility" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}><StudioIcon name={showPassword ? 'eye-off' : 'eye'} size={17} /></button></span></label>
          {mode === 'register' && <label>{t('confirmPassword')}<input autoComplete="new-password" type={showPassword ? 'text' : 'password'} required minLength={8} maxLength={72} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder={t('passwordHint')} /></label>}
          <button className="button-primary account-submit" disabled={busy} type="submit">{busy ? t('saving') : mode === 'register' ? t('create') : t('signInAction')}<StudioIcon name="arrow-up-right" size={17} /></button>
        </form>
        {message && <div className={`account-message ${message.includes('স্বাগতম') || message.includes('Welcome') ? 'success' : ''}`} role="status">{message}</div>}
        <div className="account-switch">{mode === 'register' ? t('switchToLogin') : t('switchToRegister')} <button type="button" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setMessage(''); }}>{mode === 'register' ? t('signInAction') : t('createAccount')}</button></div>
        <div className="account-security"><StudioIcon name="shield-check" size={15} /> {locale === 'bn' ? 'তোমার পাসওয়ার্ড নিরাপদভাবে হ্যাশ করে রাখা হয়।' : 'Your password is securely hashed before storage.'}</div>
      </div>
    </section>
  );
}
