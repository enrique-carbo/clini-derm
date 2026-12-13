import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { getSeverityLevel } from './calculators';
import type { HurleyStageValue } from './types';

const HURLEY_STAGES: Exclude<HurleyStageValue, null>[] = [1, 2, 3];

export function HurleyCalculator() {
  const { t } = useTranslation('scales');
  const hurley = useAppStore((s) => selectDraft(s).hurley);
  const setHurleyStage = useAppStore((s) => s.setHurleyStage);
  const resetScale = useAppStore((s) => s.resetScale);

  const severity = getSeverityLevel('hurley', hurley);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('hurley.code')} — {t('hurley.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('hurley.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('hurley.stageLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {hurley !== null ? t(`hurley.stages.${hurley}.short`) : '—'}
              </span>
              {hurley !== null ? (
                <span
                  className={cn(
                    'text-xs font-semibold',
                    severity.tone === 'mild' && 'text-[var(--status-mild)]',
                    severity.tone === 'moderate' && 'text-[var(--status-moderate)]',
                    severity.tone === 'severe' && 'text-[var(--status-severe)]'
                  )}
                >
                  {t(`severity.${severity.key}`)}
                </span>
              ) : null}
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => resetScale('hurley')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div
        className="flex flex-col gap-2.5"
        role="radiogroup"
        aria-label={t('hurley.name')}
      >
        {HURLEY_STAGES.map((stage) => {
          const selected = hurley === stage;
          return (
            <button
              key={stage}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setHurleyStage(stage)}
              className={cn(
                'flex items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] hover:border-[var(--border-strong)]'
              )}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                  )}
                >
                  {t(`hurley.stages.${stage}.short`)}
                </span>
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`hurley.stages.${stage}.title`)}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {t(`hurley.stages.${stage}.desc`)}
                  </p>
                </div>
              </div>
              {selected ? (
                <Check
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('hurley.note')}
      </div>
    </div>
  );
}
