import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { calculateSevenPointScore, getSeverityLevel } from './calculators';
import type { SevenPointCriterionKey } from './types';

const MAJOR_CRITERIA: SevenPointCriterionKey[] = [
  'atypicalNetwork',
  'blueWhiteVeil',
  'atypicalVascular',
];

const MINOR_CRITERIA: SevenPointCriterionKey[] = [
  'irregularStreaks',
  'irregularPigmentation',
  'irregularDotsGlobules',
  'regressionStructures',
];

export function SevenPointCalculator() {
  const { t } = useTranslation('scales');
  const data = useAppStore((s) => selectDraft(s).seven_point);
  const toggleSevenPointCriterion = useAppStore((s) => s.toggleSevenPointCriterion);
  const resetScale = useAppStore((s) => s.resetScale);

  const score = calculateSevenPointScore(data);
  const severity = getSeverityLevel('seven_point', score);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('seven_point.profile')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('seven_point.code')} — {t('seven_point.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('seven_point.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 10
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
            onClick={() => resetScale('seven_point')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card padding="md">
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            {t('seven_point.majorTitle')}
          </h3>
          <div className="flex flex-col gap-2">
            {MAJOR_CRITERIA.map((key) => {
              const active = data[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleSevenPointCriterion(key)}
                  aria-pressed={active}
                  className={cn(
                    'flex min-h-[48px] items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span>{t(`seven_point.criteria.${key}`)}</span>
                  <span className="inline-flex items-center gap-2 shrink-0 font-mono text-xs font-semibold">
                    <span>+2</span>
                    {active ? (
                      <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card padding="md">
          <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            {t('seven_point.minorTitle')}
          </h3>
          <div className="flex flex-col gap-2">
            {MINOR_CRITERIA.map((key) => {
              const active = data[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleSevenPointCriterion(key)}
                  aria-pressed={active}
                  className={cn(
                    'flex min-h-[48px] items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span>{t(`seven_point.criteria.${key}`)}</span>
                  <span className="inline-flex items-center gap-2 shrink-0 font-mono text-xs font-semibold">
                    <span>+1</span>
                    {active ? (
                      <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('seven_point.thresholds')}
      </div>
    </div>
  );
}
