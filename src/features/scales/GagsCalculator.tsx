import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  GAGS_FACTORS,
  GAGS_REGION_ORDER,
  calculateGagsRegionSubtotal,
  calculateGagsScore,
  getSeverityLevel,
} from './calculators';
import type { GagsGradeValue } from './types';

const GAGS_GRADES: GagsGradeValue[] = [0, 1, 2, 3, 4];

export function GagsCalculator() {
  const { t } = useTranslation('scales');
  const gags = useAppStore((s) => selectDraft(s).gags);
  const updateGagsRegion = useAppStore((s) => s.updateGagsRegion);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalScore = calculateGagsScore(gags);
  const severity = getSeverityLevel('gags', totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('gags.code')} — {t('gags.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('gags.description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 44
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {totalScore}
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
            onClick={() => resetScale('gags')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {GAGS_REGION_ORDER.map((region) => {
          const grade = gags[region];
          const factor = GAGS_FACTORS[region];
          const subtotal = calculateGagsRegionSubtotal(region, gags);

          return (
            <Card key={region} padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`gags.regions.${region}`)}
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {t('gags.factor', { value: factor })}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t('gags.subtotal')}
                  </div>
                  <div className="font-mono text-lg font-semibold text-[var(--accent)] tabular-nums">
                    {subtotal}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-5">
                {GAGS_GRADES.map((step) => {
                  const selected = grade === step;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => updateGagsRegion(region, step)}
                      aria-pressed={selected}
                      className={cn(
                        'flex min-h-[44px] sm:min-h-[54px] flex-row sm:flex-col items-center sm:justify-center gap-2 sm:gap-1 rounded-md border px-3 sm:px-1.5 py-2 text-left sm:text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      <span className="font-mono text-xs font-bold tabular-nums">
                        {t(`gags.grades.${step}.short`)}
                      </span>
                      <span className="text-[11px] leading-tight">
                        {t(`gags.grades.${step}.label`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('gags.thresholds')}
      </div>
    </div>
  );
}
