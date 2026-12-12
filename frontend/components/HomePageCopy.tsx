'use client';

import { useI18n } from '@/components/Providers';
import type { MessageKey } from '@/lib/messages';

export function HomePageCopy({ field }: { field: MessageKey }) {
  const { t } = useI18n();
  return <>{t(field)}</>;
}
