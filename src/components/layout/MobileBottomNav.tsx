import { ClipboardCheck, History, Layers, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';
import {
  selectActiveView,
  selectIsMobileSettingsOpen,
  useAppStore,
} from '../../store';
import type { AppView } from '../../store/types';

const MOBILE_TABS: { id: AppView; labelKey: string; Icon: typeof ClipboardCheck }[] = [
  { id: 'workspace', labelKey: 'nav.workspace', Icon: ClipboardCheck },
  { id: 'history', labelKey: 'nav.history', Icon: History },
  { id: 'pathology', labelKey: 'nav.pathology', Icon: Layers },
];

export function MobileBottomNav() {
  const { t } = useTranslation('common');
  const activeView = useAppStore(selectActiveView);
  const isSettingsOpen = useAppStore(selectIsMobileSettingsOpen);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const openMobileSettings = useAppStore((s) => s.openMobileSettings);

  return (
    <nav
      aria-label={t('app.mobileNavigation')}
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--surface-raised)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="grid h-16 grid-cols-4 items-center">
        {MOBILE_TABS.map(({ id, labelKey, Icon }) => {
          const isActive = !isSettingsOpen && activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex h-full min-h-[44px] flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                isActive
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                {t(labelKey)}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={openMobileSettings}
          aria-expanded={isSettingsOpen}
          className={cn(
            'flex h-full min-h-[44px] flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
            isSettingsOpen
              ? 'text-[var(--accent)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          )}
        >
          <SlidersHorizontal className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
            {t('nav.settings')}
          </span>
        </button>
      </div>
    </nav>
  );
}
