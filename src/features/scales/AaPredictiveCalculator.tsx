import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  calculateAaPredictiveScore,
  getSeverityLevel,
} from './calculators';
import type {
  AaPredictiveNegativeKey,
  AaPredictivePositiveKey,
} from './types';

const NEGATIVE_MARKERS: AaPredictiveNegativeKey[] = [
  'blackDots',
  'brokenHairs',
  'exclamationMarkHairs',
];

const POSITIVE_MARKERS: AaPredictivePositiveKey[] = [
  'uprightRegrowingHairs',
  'pigtailHairs',
];

export function AaPredictiveCalculator() {
  const { t } = useTranslation('scales');
  const data = useAppStore((s) => selectDraft(s).aa_predictive);
  const toggleAaPredictiveMarker = useAppStore(
    (s) => s.toggleAaPredictiveMarker
  );
  const resetScale = useAppStore((s) => s.resetScale);

  const score = calculateAaPredictiveScore(data);
  const severity = getSeverityLevel('aa_predictive', score);
  const formattedScore = score > 0 ? `+${score}` : String(score);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('aa_predictive.utility')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('aa_predictive.code')} — {t('aa_predictive.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('aa_predictive.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('aa_predictive.scoreLabel')} (-3 … +2)
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {formattedScore}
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
            onClick={() => resetScale('aa_predictive')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Negative Activity Markers (-1 pt each) */}
        <Card padding="md">
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            {t('aa_predictive.negativeTitle')}
          </h3>
          <div className="flex flex-col gap-2.5">
            {NEGATIVE_MARKERS.map((marker) => {
              const active = data[marker];
              return (
                <button
                  key={marker}
                  type="button"
                  onClick={() => toggleAaPredictiveMarker(marker)}
                  aria-pressed={active}
                  className={cn(
                    'flex min-h-[52px] items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--status-severe)] bg-[var(--surface-subtle)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span>{t(`aa_predictive.markers.${marker}`)}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        'font-mono text-xs font-bold tabular-nums',
                        active
                          ? 'text-[var(--status-severe)]'
                          : 'text-[var(--text-muted)]'
                      )}
                    >
                      -1
                    </span>
                    {active ? (
                      <Check
                        className="h-4 w-4 text-[var(--status-severe)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Positive Regrowth Markers (+1 pt each) */}
        <Card padding="md">
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            {t('aa_predictive.positiveTitle')}
          </h3>
          <div className="flex flex-col gap-2.5">
            {POSITIVE_MARKERS.map((marker) => {
              const active = data[marker];
              return (
                <button
                  key={marker}
                  type="button"
                  onClick={() => toggleAaPredictiveMarker(marker)}
                  aria-pressed={active}
                  className={cn(
                    'flex min-h-[52px] items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--status-clear)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span>{t(`aa_predictive.markers.${marker}`)}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={cn(
                        'font-mono text-xs font-bold tabular-nums',
                        active
                          ? 'text-[var(--status-clear)]'
                          : 'text-[var(--text-muted)]'
                      )}
                    >
                      +1
                    </span>
                    {active ? (
                      <Check
                        className="h-4 w-4 text-[var(--status-clear)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('aa_predictive.thresholds')}
      </div>
    </div>
  );
}
