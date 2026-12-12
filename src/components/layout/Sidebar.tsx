import { Database, Monitor, Moon, Sun, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PATHOLOGY_LIST } from '../../features/pathology/pathologyRegistry';
import { cn } from '../../lib/cn';
import {
  selectActivePathology,
  selectClinicianProfile,
  selectLanguage,
  selectTheme,
  useAppStore,
} from '../../store';
import type { ThemeMode } from '../../store/types';
import { Button } from '../ui/Button';
import { PWAInstallButton } from './PWAInstallButton';

const THEME_OPTIONS: { id: ThemeMode; labelKey: string; Icon: typeof Sun }[] = [
  { id: 'light', labelKey: 'settings.themeLight', Icon: Sun },
  { id: 'dark', labelKey: 'settings.themeDark', Icon: Moon },
  { id: 'system', labelKey: 'settings.themeSystem', Icon: Monitor },
];

export function SidebarControls({ onAfterSelect }: { onAfterSelect?: () => void }) {
  const { t, i18n } = useTranslation('common');
  const theme = useAppStore(selectTheme);
  const language = useAppStore(selectLanguage);
  const activePathology = useAppStore(selectActivePathology);
  const clinicianProfile = useAppStore(selectClinicianProfile);

  const setTheme = useAppStore((s) => s.setTheme);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setActivePathology = useAppStore((s) => s.setActivePathology);
  const openBackupModal = useAppStore((s) => s.openBackupModal);
  const openClinicianProfileModal = useAppStore((s) => s.openClinicianProfileModal);

  const sortedPathologies = [...PATHOLOGY_LIST].sort((a, b) =>
    t(a.shortTitleKey).localeCompare(t(b.shortTitleKey), i18n.language, {
      sensitivity: 'base',
    })
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Pathology Selector */}
      <section className="flex flex-col gap-2">
        <div className="text-xs font-medium text-[var(--text-muted)]">
          {t('pathology.label')}
        </div>
        <div className="grid grid-cols-1 gap-2">
          {sortedPathologies.map((patho) => {
            const active = activePathology === patho.id;
            return (
              <button
                key={patho.id}
                type="button"
                onClick={() => {
                  setActivePathology(patho.id);
                  onAfterSelect?.();
                }}
                className={cn(
                  'flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                )}
              >
                <span className="truncate">{t(patho.shortTitleKey)}</span>
                <span className="ml-2 font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                  {patho.scales.length}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Theme & Language Controls */}
      <div className="grid grid-cols-1 gap-4">
        <section className="flex flex-col gap-2">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {t('settings.theme')}
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1">
            {THEME_OPTIONS.map(({ id, labelKey, Icon }) => {
              const active = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex min-h-[40px] sm:min-h-[34px] items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                    active
                      ? 'bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                      : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(labelKey)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {t('settings.language')}
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1">
            {(
              [
                ['es', t('settings.es')],
                ['en', t('settings.en')],
              ] as const
            ).map(([code, label]) => {
              const active = language === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  aria-pressed={active}
                  className={cn(
                    'min-h-[40px] sm:min-h-[34px] rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                    active
                      ? 'bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                      : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Profile, Backup, PWA Install & Local Storage Sync */}
      <div className="flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={openClinicianProfileModal}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
            <span className="flex min-w-0 flex-col">
              <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                {t('profile.button')}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] truncate">
                {clinicianProfile.fullName || t('profile.configure')}
              </span>
            </span>
          </span>
        </button>
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          leftIcon={<Database className="h-3.5 w-3.5" />}
          onClick={openBackupModal}
        >
          {t('backup.button')}
        </Button>
        <PWAInstallButton />
        <div className="text-xs text-[var(--text-muted)]">
          {t('app.localDataNote')}
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:block w-[256px] shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5">
      <SidebarControls />
    </aside>
  );
}
