import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  PASI_WEIGHTS,
  calculatePasiRegionSubtotal,
  calculatePasiScore,
  getSeverityLevel,
} from './calculators';
import type { PasiRegionKey } from './types';

const REGIONS: PasiRegionKey[] = ['head', 'upper', 'trunk', 'lower'];
const SEVERITY_STEPS = [0, 1, 2, 3, 4] as const;
const AREA_STEPS = [0, 1, 2, 3, 4, 5, 6] as const;

export function PasiCalculator() {
  const { t } = useTranslation('scales');
  const pasi = useAppStore((s) => selectDraft(s).pasi);
  const updatePasiRegion = useAppStore((s) => s.updatePasiRegion);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalScore = calculatePasiScore(pasi);
  const severity = getSeverityLevel('pasi', totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {t('pasi.code')} — {t('pasi.name')}
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('pasi.description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 72.0
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {totalScore.toFixed(1)}
              </span>
              <span
                className={cn(
                  'text-xs font-semibold',
                  severity.tone === 'clear' && 'text-[var(--status-clear)]',
                  severity.tone === 'mild' && 'text-[var(--status-mild)]',
                  severity.tone === 'moderate' && 'text-[var(--status-moderate)]',
                  severity.tone === 'severe' && 'text-[var(--status-severe)]'
                )}
              >
                {t(`severity.${severity.key}`)}
              </span>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => resetScale('pasi')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {REGIONS.map((region) => {
          const regionData = pasi[region];
          const subtotal = calculatePasiRegionSubtotal(region, pasi);
          const weight = PASI_WEIGHTS[region];

          return (
            <Card key={region} padding="md">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`pasi.regions.${region}`)}
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {t('pasi.weight', { value: weight.toFixed(1) })}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t('pasi.subtotal')}
                  </div>
                  <div className="font-mono text-lg font-semibold text-[var(--accent)] tabular-nums">
                    {subtotal.toFixed(1)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                {(
                  [
                    ['erythema', 'pasi.erythema'],
                    ['induration', 'pasi.induration'],
                    ['desquamation', 'pasi.desquamation'],
                  ] as const
                ).map(([field, labelKey]) => (
                  <div key={field} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-secondary)]">
                        {t(labelKey)}
                      </span>
                      <span className="font-mono text-[var(--text-muted)]">
                        {t(`pasi.severityLevels.${regionData[field]}`)}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {SEVERITY_STEPS.map((step) => {
                        const selected = regionData[field] === step;
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={() =>
                              updatePasiRegion(region, { [field]: step })
                            }
                            aria-pressed={selected}
                            className={cn(
                              'h-11 sm:h-9 rounded-md border text-xs font-mono font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                              selected
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                                : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            {step}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="flex flex-col gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">
                      {t('pasi.area')}
                    </span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {t(`pasi.areaLevels.${regionData.area}`)}
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {AREA_STEPS.map((step) => {
                      const selected = regionData.area === step;
                      return (
                        <button
                          key={step}
                          type="button"
                          onClick={() => updatePasiRegion(region, { area: step })}
                          aria-pressed={selected}
                          className={cn(
                            'h-11 sm:h-9 rounded-md border text-xs font-mono font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          {step}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono">{t('pasi.formula')}</span>
        <span>{t('pasi.thresholdNote')}</span>
      </div>
    </div>
  );
}
