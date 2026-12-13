import { CopyCheck, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  UAS7_DAY_ORDER,
  evaluateUas7Breakdown,
  getSeverityLevel,
} from './calculators';
import type { UasScoreValue } from './types';

const UAS_OPTIONS: UasScoreValue[] = [0, 1, 2, 3];

export function Uas7Calculator() {
  const { t } = useTranslation('scales');
  const uas7 = useAppStore((s) => selectDraft(s).uas7);
  const updateUas7Day = useAppStore((s) => s.updateUas7Day);
  const applyUas7Day1ToWeek = useAppStore((s) => s.applyUas7Day1ToWeek);
  const resetScale = useAppStore((s) => s.resetScale);

  const breakdown = evaluateUas7Breakdown(uas7);
  const severity = getSeverityLevel('uas7', breakdown.totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('uas7.code')} — {t('uas7.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('uas7.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 42
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {breakdown.totalScore}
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
            onClick={() => resetScale('uas7')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Subtotals & Quick Week Fill */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs font-medium text-[var(--text-secondary)] tabular-nums">
          <span>{t('uas7.whealsSubtotal', { value: breakdown.whealsTotal })}</span>
          <span>{t('uas7.itchSubtotal', { value: breakdown.itchTotal })}</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<CopyCheck className="h-3.5 w-3.5" />}
          onClick={applyUas7Day1ToWeek}
        >
          {t('uas7.copyDay1')}
        </Button>
      </div>

      {/* 7-Day Activity Matrix */}
      <Card padding="none" className="divide-y divide-[var(--border-subtle)]">
        {UAS7_DAY_ORDER.map((dayKey) => {
          const dayScore = uas7[dayKey];
          const dayTotal = dayScore.wheals + dayScore.itch;
          return (
            <div key={dayKey} className="flex flex-col gap-3 px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {t(`uas7.days.${dayKey}`)}
                </span>
                <span className="font-mono text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                  {t('uas7.dayTotal', { value: dayTotal })}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {/* Wheals */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {t('uas7.whealsLabel')}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {UAS_OPTIONS.map((opt) => {
                      const selected = dayScore.wheals === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateUas7Day(dayKey, { wheals: opt })}
                          aria-pressed={selected}
                          className={cn(
                            'min-h-[44px] sm:min-h-[38px] rounded-md border px-2 py-1.5 text-center text-[11px] font-medium leading-tight transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          {t(`uas7.whealsOptions.${opt}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pruritus */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {t('uas7.itchLabel')}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {UAS_OPTIONS.map((opt) => {
                      const selected = dayScore.itch === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => updateUas7Day(dayKey, { itch: opt })}
                          aria-pressed={selected}
                          className={cn(
                            'min-h-[44px] sm:min-h-[38px] rounded-md border px-2 py-1.5 text-center text-[11px] font-medium leading-tight transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                            selected
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          {t(`uas7.itchOptions.${opt}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </Card>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('uas7.thresholds')}
      </div>
    </div>
  );
}
