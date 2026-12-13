import { FileDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';
import { selectActiveView, useAppStore } from '../../store';
import type { AppView } from '../../store/types';

const NAV_ITEMS: { id: AppView; labelKey: string }[] = [
  { id: 'workspace', labelKey: 'nav.workspace' },
  { id: 'history', labelKey: 'nav.history' },
  { id: 'pathology', labelKey: 'nav.pathology' },
];

export function TopBar() {
  const { t } = useTranslation('common');
  const activeView = useAppStore(selectActiveView);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const openReportModal = useAppStore((s) => s.openReportModal);

  return (
    <header className="lg:sticky lg:top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface-raised)]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => setActiveView('workspace')}
          className="text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          {t('app.brand')}
        </button>

        {/* Zone 2: Clean single-line text navigation links (desktop; mobile uses bottom tab bar) */}
        <nav
          aria-label={t('app.mainNavigation')}
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={cn(
                  'relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {t(item.labelKey)}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--accent)]"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<FileDown className="h-4 w-4" />}
            onClick={() => openReportModal(null)}
          >
            {t('nav.exportPdf')}
          </Button>
        </div>
      </div>
    </header>
  );
}
