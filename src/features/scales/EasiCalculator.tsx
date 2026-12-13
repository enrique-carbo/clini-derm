import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  EASI_WEIGHTS,
  calculateEasiRegionSubtotal,
  calculateEasiScore,
  getSeverityLevel,
} from './calculators';
import type { EasiAgeGroup, EasiRegionKey, EasiSignKey } from './types';

const REGIONS: EasiRegionKey[] = ['head', 'upper', 'trunk', 'lower'];
const SIGNS: EasiSignKey[] = [
  'erythema',
  'induration',
  'excoriation',
  'lichenification',
];
const SEVERITY_STEPS = [0, 1, 2, 3] as const;
const AREA_STEPS = [0, 1, 2, 3, 4, 5, 6] as const;

export function EasiCalculator() {
  const { t } = useTranslation('scales');
  const easi = useAppStore((s) => selectDraft(s).easi);
  const setEasiAgeGroup = useAppStore((s) => s.setEasiAgeGroup);
  const updateEasiRegion = useAppStore((s) => s.updateEasiRegion);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalScore = calculateEasiScore(easi);
  const severity = getSeverityLevel('easi', totalScore);

  const ageOptions: Array<{ id: EasiAgeGroup; label: string }> = [
    { id: 'adult', label: t('easi.ageAdult') },
    { id: 'child_under_8', label: t('easi.ageChild') },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('easi.code')} — {t('easi.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('easi.description')}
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
            onClick={() => resetScale('easi')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Age Group Selector for Anatomical Weighting */}
      <Card padding="md">
        <div className="flex flex-col gap-2.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            {t('easi.ageGroupLabel')}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ageOptions.map((opt) => {
              const selected = easi.ageGroup === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEasiAgeGroup(opt.id)}
                  aria-pressed={selected}
                  className={cn(
                    'min-h-[44px] rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* 4 Anatomical Regions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {REGIONS.map((region) => {
          const regionData = easi.regions[region];
          const subtotal = calculateEasiRegionSubtotal(region, easi);
          const weight = EASI_WEIGHTS[easi.ageGroup][region];

          return (
            <Card key={region} padding="md">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`easi.regions.${region}`)}
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {t('easi.weight', { value: weight.toFixed(1) })}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t('easi.subtotal')}
                  </div>
                  <div className="font-mono text-lg font-semibold text-[var(--accent)] tabular-nums">
                    {subtotal.toFixed(1)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3.5">
                {SIGNS.map((sign) => (
                  <div key={sign} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-secondary)]">
                        {t(`easi.signs.${sign}`)}
                      </span>
                      <span className="font-mono text-[var(--text-muted)]">
                        {t(`easi.severityLevels.${regionData[sign]}`)}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SEVERITY_STEPS.map((step) => {
                        const selected = regionData[sign] === step;
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={() => updateEasiRegion(region, { [sign]: step })}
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
                      {t('easi.area')}
                    </span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {t(`easi.areaLevels.${regionData.area}`)}
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {AREA_STEPS.map((step) => {
                      const selected = regionData.area === step;
                      return (
                        <button
                          key={step}
                          type="button"
                          onClick={() => updateEasiRegion(region, { area: step })}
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
        <span className="font-mono">{t('easi.formula')}</span>
        <span>{t('easi.thresholds')}</span>
      </div>
    </div>
  );
}
