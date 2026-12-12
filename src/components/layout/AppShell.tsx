import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { selectToastKey, useAppStore } from '../../store';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileSettingsSheet } from './MobileSettingsSheet';
import { OfflineIndicator } from './OfflineIndicator';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { UpdatePrompt } from './UpdatePrompt';

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common');
  const toastKey = useAppStore(selectToastKey);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-base)] text-[var(--text-primary)]">
      <TopBar />
      <OfflineIndicator />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 pt-4 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      <MobileBottomNav />
      <MobileSettingsSheet />
      <UpdatePrompt />

      {toastKey ? (
        <div
          role="status"
          className="fixed bottom-20 right-4 lg:bottom-5 lg:right-5 z-50 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]"
        >
          <CheckCircle2
            className="h-4 w-4 text-[var(--status-clear)] shrink-0"
            aria-hidden="true"
          />
          <span>{t(toastKey)}</span>
        </div>
      ) : null}
    </div>
  );
}
