import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { calculateThreePointScore, getSeverityLevel } from './calculators';
import type { ThreePointCriterionKey } from './types';

const CRITERIA_KEYS: ThreePointCriterionKey[] = [
  'asymmetry',
  'atypicalNetwork',
  'blueWhiteStructures',
];

export function ThreePointCalculator() {
  const { t } = useTranslation('scales');
  const data = useAppStore((s) => selectDraft(s).three_point);
  const toggleThreePointCriterion = useAppStore((s) => s.toggleThreePointCriterion);
  const resetScale = useAppStore((s) => s.resetScale);

  const score = calculateThreePointScore(data);
  const severity = getSeverityLevel('three_point', score);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('three_point.profile')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('three_point.code')} — {t('three_point.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('three_point.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 3
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {score}
              </span>
              <span
                className={cn(
                  'text-xs font-semibold',
                  severity.tone === 'clear' && 'text-[var(--status-clear)]',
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
            onClick={() => resetScale('three_point')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {CRITERIA_KEYS.map((key) => {
          const active = data[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => toggleThreePointCriterion(key)}
              aria-pressed={active}
              className={cn(
                'flex min-h-[56px] items-center justify-between gap-4 rounded-xl border p-4 text-left text-sm font-medium transition-colors cursor-pointer',
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              )}
            >
              <span>{t(`three_point.criteria.${key}`)}</span>
              <span className="inline-flex items-center gap-2 shrink-0 font-mono text-xs font-semibold">
                <span>{active ? '+1' : '0'}</span>
                {active ? (
                  <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('three_point.thresholds')}
      </div>
    </div>
  );
}
