'use client';

import AccountForm from '@/components/AccountForm';
import { AccountDashboard } from '@/components/AccountDashboard';
import { useAuth, useI18n } from '@/components/Providers';

export default function AccountPage() {
  const { user, status } = useAuth();
  const { t } = useI18n();

  if (status === 'loading') {
    return <div className="account-loading"><span className="loading-mark" /><p>{t('loading')}</p></div>;
  }
  return <div className="account-page">{user ? <AccountDashboard /> : <AccountForm />}</div>;
}
