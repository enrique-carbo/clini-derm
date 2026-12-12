import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { selectIsOnline, useAppStore } from '../../store';

export function OfflineIndicator() {
  const { t } = useTranslation('common');
  const isOnline = useAppStore(selectIsOnline);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-medium text-[var(--status-moderate)]"
    >
      <div className="mx-auto flex max-w-[1440px] items-center gap-2 sm:px-2">
        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t('app.offlineBanner')}</span>
      </div>
    </div>
  );
}
