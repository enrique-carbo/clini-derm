import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectActivePathology, useAppStore } from '../../store';
import { PATHOLOGY_LIST } from './pathologyRegistry';

export function PathologyView() {
  const { t, i18n } = useTranslation(['common', 'scales']);
  const activePathology = useAppStore(selectActivePathology);
  const setActivePathology = useAppStore((s) => s.setActivePathology);
  const setActiveView = useAppStore((s) => s.setActiveView);

  const sortedPathologies = [...PATHOLOGY_LIST].sort((a, b) =>
    t(`common:${a.titleKey}`).localeCompare(
      t(`common:${b.titleKey}`),
      i18n.language,
      { sensitivity: 'base' }
    )
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          {t('common:pathology.label')}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          {t('common:pathology.registryNote')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sortedPathologies.map((item) => {
          const isSelected = activePathology === item.id;
          return (
            <Card
              key={item.id}
              padding="lg"
              className={cn(
                'flex flex-col justify-between gap-5',
                isSelected && 'border-[var(--accent)]'
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {t('common:pathology.scalesAvailable', {
                        count: item.scales.length,
                      })}
                    </div>
                    <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                      {t(`common:${item.titleKey}`)}
                    </h2>
                  </div>
                  {isSelected ? (
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                  {t(`common:${item.descriptionKey}`)}
                </p>

                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {item.scales.map((scaleId, idx) => {
                      const isShared = item.sharedScales.includes(scaleId);
                      return (
                        <span key={scaleId} className="inline-flex items-center gap-1.5">
                          {idx > 0 ? (
                            <span className="text-[var(--text-muted)]" aria-hidden="true">
                              ·
                            </span>
                          ) : null}
                          <span className="font-mono font-semibold text-[var(--text-primary)]">
                            {t(`scales:${scaleId}.code`)}
                          </span>
                          {isShared ? (
                            <span className="text-[11px] text-[var(--accent)]">
                              ({t('common:pathology.sharedInstrument')})
                            </span>
                          ) : null}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    setActivePathology(item.id);
                    setActiveView('workspace');
                  }}
                >
                  {t('common:history.goToWorkspace')}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
