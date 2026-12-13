import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  VES_AREA_GROUPS,
  VES_AREA_WEIGHTS,
  calculateVesScore,
  getSeverityLevel,
} from './calculators';
import type { VesGradeValue } from './types';

const VES_GRADES: VesGradeValue[] = [0, 1, 2, 3, 4, 5];

export function VesCalculator() {
  const { t } = useTranslation('scales');
  const ves = useAppStore((s) => selectDraft(s).ves);
  const updateVesArea = useAppStore((s) => s.updateVesArea);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalVes = calculateVesScore(ves);
  const severity = getSeverityLevel('ves', totalVes);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('ves.code')} — {t('ves.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('ves.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('ves.totalLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {totalVes.toFixed(1)}%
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
            onClick={() => resetScale('ves')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {VES_AREA_GROUPS.map((group) => (
          <Card key={group.groupKey} padding="md" className="flex flex-col gap-3">
            <div className="border-b border-[var(--border-subtle)] pb-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {t(`ves.groups.${group.groupKey}`)}
              </h3>
            </div>

            <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
              {group.areas.map((area) => {
                const grade = ves[area];
                const weight = VES_AREA_WEIGHTS[area];

                return (
                  <div
                    key={area}
                    className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[var(--text-primary)]">
                        {t(`ves.areas.${area}`)}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        {weight.toFixed(1)}% BSA
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
                      {VES_GRADES.map((step) => {
                        const selected = grade === step;
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={() => updateVesArea(area, step)}
                            aria-pressed={selected}
                            className={cn(
                              'min-h-[40px] sm:min-h-[34px] rounded-md border px-1.5 py-1 text-[11px] font-mono font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] tabular-nums',
                              selected
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                                : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            {t(`ves.grades.${step}`)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('ves.thresholds')}
      </div>
    </div>
  );
}
