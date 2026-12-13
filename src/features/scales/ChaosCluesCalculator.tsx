import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { evaluateChaosCluesResult, getSeverityLevel } from './calculators';
import type { ChaosClueKey } from './types';

const CLUE_KEYS: ChaosClueKey[] = [
  'eccentricStructureless',
  'thickLines',
  'peripheralBlackDots',
  'radialLines',
  'whiteLines',
  'polymorphousVessels',
  'parallelOrGrayBlue',
  'angulatedLines',
];

export function ChaosCluesCalculator() {
  const { t } = useTranslation('scales');
  const draft = useAppStore(selectDraft);
  const data = draft.chaos_clues;
  const toggleChaosCluesChaos = useAppStore((s) => s.toggleChaosCluesChaos);
  const toggleChaosClueItem = useAppStore((s) => s.toggleChaosClueItem);
  const resetScale = useAppStore((s) => s.resetScale);

  const result = evaluateChaosCluesResult(data);
  const displayScore = result.isSuspicious ? result.clueCount : 0;
  const severity = getSeverityLevel('chaos_clues', displayScore, draft);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('chaos_clues.profile')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('chaos_clues.code')} — {t('chaos_clues.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('chaos_clues.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">Clues / 8</div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {result.clueCount}
              </span>
              <span
                className={cn(
                  'text-xs font-semibold',
                  severity.tone === 'clear' && 'text-[var(--status-clear)]',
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
            onClick={() => resetScale('chaos_clues')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Step 1: Chaos */}
      <Card padding="md">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          {t('chaos_clues.chaosStepTitle')}
        </h3>
        <button
          type="button"
          onClick={toggleChaosCluesChaos}
          aria-pressed={data.chaos}
          className={cn(
            'flex w-full min-h-[52px] items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer',
            data.chaos
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
          )}
        >
          <span>{t('chaos_clues.chaosToggle')}</span>
          {data.chaos ? (
            <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          ) : null}
        </button>

        {!data.chaos ? (
          <p className="mt-2.5 text-xs text-[var(--text-muted)]">
            {t('chaos_clues.chaosAbsentNote')}
          </p>
        ) : null}
      </Card>

      {/* Step 2: 8 Clues */}
      <Card padding="md">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          {t('chaos_clues.cluesStepTitle')}
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {CLUE_KEYS.map((clue) => {
            const active = data.clues[clue];
            return (
              <button
                key={clue}
                type="button"
                onClick={() => toggleChaosClueItem(clue)}
                aria-pressed={active}
                className={cn(
                  'flex min-h-[48px] items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                <span>{t(`chaos_clues.clues.${clue}`)}</span>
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

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('chaos_clues.thresholds')}
      </div>
    </div>
  );
}
