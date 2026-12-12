'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useAuth, useI18n, useTheme } from '@/components/Providers';
import { StudioIcon } from '@/components/StudioIcon';

export function AccountDashboard() {
  const { user, logout, updateProfile } = useAuth();
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [projectCount, setProjectCount] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/projects', { cache: 'no-store' })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data && Array.isArray(data.projects)) setProjectCount(data.projects.length); })
      .catch(() => { if (active) setProjectCount(null); });
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await updateProfile({ name, preferredLocale: locale, theme });
      setMessage(t('saved'));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your profile.');
    } finally {
      setBusy(false);
    }
  }

  if (!user) return null;

  return (
    <section className="account-dashboard">
      <div className="account-dashboard-heading">
        <div><div className="eyebrow"><span className="eyebrow-mark" /> MEMBER DESK / {user.role.toUpperCase()}</div><h1>{locale === 'bn' ? `স্বাগতম, ${user.name.split(' ')[0]}।` : `Welcome back, ${user.name.split(' ')[0]}.`}</h1><p>{t('accountSubtitle')}</p></div>
        <button type="button" className="button-secondary signout-button" onClick={() => void logout()}><StudioIcon name="log-out" size={17} /> {t('signOut')}</button>
      </div>
      <div className="account-summary-grid">
        <article className="account-summary-card summary-profile"><span className="summary-icon"><StudioIcon name="user-round" size={21} /></span><small>{t('profile')}</small><strong>{user.name}</strong><span>{user.email}</span></article>
        <article className="account-summary-card summary-work"><span className="summary-icon"><StudioIcon name="folder-heart" size={21} /></span><small>{t('savedWork')}</small><strong>{projectCount === null ? '—' : projectCount}</strong><span>{locale === 'bn' ? 'সংরক্ষিত প্রজেক্ট' : 'Saved projects'}</span></article>
        <article className="account-summary-card summary-date"><span className="summary-icon"><StudioIcon name="calendar-days" size={21} /></span><small>{locale === 'bn' ? 'সদস্য হয়েছেন' : 'Member since'}</small><strong>{new Date(user.createdAt).toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', year: 'numeric' })}</strong><span>{locale === 'bn' ? 'তোমার স্টুডিও যাত্রা' : 'Your studio journey'}</span></article>
      </div>
      <div className="account-settings-card paper-grain">
        <div className="settings-heading"><div><div className="eyebrow">PERSONAL DETAILS</div><h2>{t('accountSettings')}</h2></div><span className="settings-pencil"><StudioIcon name="pencil-line" size={18} /></span></div>
        <form onSubmit={save} className="profile-settings-form">
          <label>{t('name')}<input required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>{t('email')}<input value={user.email} disabled readOnly /></label>
          <div className="setting-choice"><span>{locale === 'bn' ? 'ভাষা' : 'Language'}</span><div className="choice-buttons"><button type="button" className={locale === 'bn' ? 'selected' : ''} onClick={() => setLocale('bn')}>বাংলা</button><button type="button" className={locale === 'en' ? 'selected' : ''} onClick={() => setLocale('en')}>English</button></div></div>
          <div className="setting-choice"><span>{locale === 'bn' ? 'স্টুডিওর আলো' : 'Studio lighting'}</span><div className="choice-buttons"><button type="button" className={theme === 'paper' ? 'selected' : ''} onClick={() => setTheme('paper')}><StudioIcon name="sun" size={15} /> {t('themePaper')}</button><button type="button" className={theme === 'night' ? 'selected' : ''} onClick={() => setTheme('night')}><StudioIcon name="moon" size={15} /> {t('themeNight')}</button></div></div>
          <button className="button-primary save-profile-button" type="submit" disabled={busy}>{busy ? t('saving') : t('saveChanges')} <StudioIcon name="arrow-up-right" size={17} /></button>
        </form>
        {message && <p className="profile-message" role="status">{message}</p>}
      </div>
    </section>
  );
}
