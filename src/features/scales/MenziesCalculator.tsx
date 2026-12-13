import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { evaluateMenziesResult, getSeverityLevel } from './calculators';
import type { MenziesPositiveKey } from './types';

const POSITIVE_FEATURES: MenziesPositiveKey[] = [
  'blueWhiteVeil',
  'multipleBrownDots',
  'pseudopods',
  'radialStreaming',
  'scarLikeDepigmentation',
  'peripheralBlackDots',
  'multipleColors',
  'multipleBlueGrayDots',
  'broadenedNetwork',
];

export function MenziesCalculator() {
  const { t } = useTranslation('scales');
  const draft = useAppStore(selectDraft);
  const data = draft.menzies;
  const toggleMenziesNegative = useAppStore((s) => s.toggleMenziesNegative);
  const toggleMenziesPositive = useAppStore((s) => s.toggleMenziesPositive);
  const resetScale = useAppStore((s) => s.resetScale);

  const result = evaluateMenziesResult(data);
  const displayScore = result.isSuspicious ? result.positiveCount : 0;
  const severity = getSeverityLevel('menzies', displayScore, draft);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('menzies.profile')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('menzies.code')} — {t('menzies.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('menzies.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('menzies.positiveCountLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {result.positiveCount}/9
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
            onClick={() => resetScale('menzies')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Step 1: Negative Exclusion Criteria */}
      <Card padding="md">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          {t('menzies.negativeTitle')}
        </h3>
        <p className="mt-1 mb-3 text-xs text-[var(--text-muted)]">
          {t('menzies.negativeDesc')}
        </p>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {(
            [
              ['symmetryOfPattern', t('menzies.symmetryOfPattern')],
              ['singleColor', t('menzies.singleColor')],
            ] as const
          ).map(([field, label]) => {
            const active = data[field];
            return (
              <button
                key={field}
                type="button"
                onClick={() => toggleMenziesNegative(field)}
                aria-pressed={active}
                className={cn(
                  'flex min-h-[48px] items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--status-clear)] bg-[var(--surface-subtle)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                <span>{label}</span>
                {active ? (
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--status-clear)]"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {result.excludedByBenignRule ? (
          <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-clear)]">
            {t('menzies.excludedNote')}
          </div>
        ) : null}
      </Card>

      {/* Step 2: 9 Positive Features */}
      <Card padding="md">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          {t('menzies.positiveTitle')}
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {POSITIVE_FEATURES.map((feature) => {
            const active = data.positiveFeatures[feature];
            return (
              <button
                key={feature}
                type="button"
                onClick={() => toggleMenziesPositive(feature)}
                aria-pressed={active}
                className={cn(
                  'flex min-h-[48px] items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                <span>{t(`menzies.features.${feature}`)}</span>
                {active ? (
                  <Check
                    className="h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
