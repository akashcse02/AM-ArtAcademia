'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AMLogo } from '@/components/AMLogo';
import { StudioIcon } from '@/components/StudioIcon';
import { useAuth, useI18n, useTheme } from '@/components/Providers';
import Link from 'next/link';

const navigation = [
  { href: '/studio', key: 'navDrawing' as const, icon: 'pencil-line' },
  { href: '/coloring', key: 'navColoring' as const, icon: 'palette' },
  { href: '/games', key: 'navGames' as const, icon: 'gamepad-2' },
  { href: '/academy', key: 'navAcademy' as const, icon: 'graduation-cap' },
  { href: '/mini-studios', key: 'nav3d' as const, icon: 'box' },
  { href: '/gallery', key: 'navGallery' as const, icon: 'palette' },
];

const moreNavigation = [
  { href: '/', label: 'Home', labelBn: 'হোম', icon: 'home' },
  { href: '/assistant', label: 'AI Art Assistant', labelBn: 'এআই আর্ট অ্যাসিস্ট্যান্ট', icon: 'sparkles' },
  { href: '/collaborate', label: 'Collaborate', labelBn: 'একসাথে আঁকো', icon: 'user-round' },
  { href: '/sync', label: 'Cloud sync', labelBn: 'ক্লাউড সিঙ্ক', icon: 'folder-heart' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t, toggleLocale, locale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, updateProfile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const changeTheme = () => {
    const next = theme === 'paper' ? 'night' : 'paper';
    toggleTheme();
    if (user) void updateProfile({ theme: next }).catch(() => undefined);
  };
  const changeLocale = () => {
    const next = locale === 'bn' ? 'en' : 'bn';
    toggleLocale();
    if (user) void updateProfile({ preferredLocale: next }).catch(() => undefined);
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">মূল কনটেন্টে যান / Skip to content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <AMLogo variant="horizontal" />
          <button className="mobile-nav-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((value) => !value)}>
            <StudioIcon name={menuOpen ? 'x' : 'menu'} size={21} />
          </button>
          <nav id="primary-navigation" className={`site-nav ${menuOpen ? 'site-nav-open' : ''}`} aria-label="Main navigation">
            {navigation.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} onClick={() => { setMenuOpen(false); setMoreOpen(false); }} className={`site-nav-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
                  <StudioIcon name={item.icon} size={17} />
                  <span>{t(item.key)}</span>
                </Link>
              );
            })}
            <div className={`site-nav-more ${moreOpen ? 'is-open' : ''}`}>
              <button className={`site-nav-link site-nav-more-trigger ${moreNavigation.some((item) => item.href !== '/' && pathname.startsWith(item.href)) ? 'active' : ''}`} type="button" aria-expanded={moreOpen} aria-haspopup="menu" onClick={() => setMoreOpen((value) => !value)}>
                <StudioIcon name="sparkles" size={17} />
                <span>{locale === 'bn' ? 'আরও' : 'More'}</span>
              </button>
              {moreOpen && <div className="site-nav-more-menu" role="menu">
                {moreNavigation.map((item) => <Link key={item.href} href={item.href} role="menuitem" onClick={() => { setMoreOpen(false); setMenuOpen(false); }} className={`site-nav-more-item ${pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)) ? 'active' : ''}`}>
                  <StudioIcon name={item.icon} size={16} /><span>{locale === 'bn' ? item.labelBn : item.label}</span>
                </Link>)}
              </div>}
            </div>
          </nav>
          <div className="header-actions">
            <button className="header-tool" type="button" onClick={changeTheme} aria-label={theme === 'paper' ? t('themeNight') : t('themePaper')} title={theme === 'paper' ? t('themeNight') : t('themePaper')}>
              <StudioIcon name={theme === 'paper' ? 'moon' : 'sun'} size={18} />
            </button>
            <button className="locale-toggle" type="button" onClick={changeLocale} aria-label="Change language" title="Change language">{locale === 'bn' ? 'EN' : 'বাং'}</button>
            {user && ['admin', 'moderator', 'instructor'].includes(user.role) && <Link href={user.role === 'instructor' ? '/admin/cms' : '/admin'} className="admin-nav-link">{user.role === 'instructor' ? 'CMS' : 'Admin'}</Link>}
            <Link href="/account" className="account-link">
              <StudioIcon name="user-round" size={17} />
              <span>{user?.name ? user.name.split(' ')[0] : t('signIn')}</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="main-area" id="main-content" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <AMLogo variant="icon" animated={false} />
          <span>{t('footerLine')}</span>
          <span className="footer-credit">AM ARTACADEMIA · THE PAPER &amp; INK STUDIO</span><Link href="/sync" className="footer-sync-link">Cloud sync</Link><Link href="/collaborate" className="footer-sync-link">Collaborate</Link>
        </div>
      </footer>
    </div>
  );
}
