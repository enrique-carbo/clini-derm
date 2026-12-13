import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { calculateDlqiScore, getSeverityLevel } from './calculators';
import type { DlqiAnswerValue, DlqiData } from './types';

const DLQI_ITEMS: { key: keyof DlqiData; domain: string }[] = [
  { key: 'q1', domain: 'symptoms' },
  { key: 'q2', domain: 'symptoms' },
  { key: 'q3', domain: 'daily' },
  { key: 'q4', domain: 'daily' },
  { key: 'q5', domain: 'leisure' },
  { key: 'q6', domain: 'leisure' },
  { key: 'q7', domain: 'work' },
  { key: 'q8', domain: 'relationships' },
  { key: 'q9', domain: 'relationships' },
  { key: 'q10', domain: 'treatment' },
];

const ANSWER_OPTIONS: DlqiAnswerValue[] = [3, 2, 1, 0];

export function DlqiCalculator() {
  const { t } = useTranslation('scales');
  const dlqi = useAppStore((s) => selectDraft(s).dlqi);
  const updateDlqiItem = useAppStore((s) => s.updateDlqiItem);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalScore = calculateDlqiScore(dlqi);
  const severity = getSeverityLevel('dlqi', totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('dlqi.sharedBadge')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('dlqi.code')} — {t('dlqi.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('dlqi.description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 30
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
            onClick={() => resetScale('dlqi')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <Card padding="none" className="divide-y divide-[var(--border-subtle)]">
        {DLQI_ITEMS.map(({ key, domain }) => {
          const currentVal = dlqi[key];
          return (
            <div
              key={key}
              className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="min-w-0 max-w-xl">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {t(`dlqi.domains.${domain}`)}
                </div>
                <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                  {t(`dlqi.questions.${key}`)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 shrink-0">
                {ANSWER_OPTIONS.map((opt) => {
                  const selected = currentVal === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateDlqiItem(key, opt)}
                      aria-pressed={selected}
                      className={cn(
                        'flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      <span>{t(`dlqi.answers.${opt}`)}</span>
                      <span className="font-mono text-[11px] opacity-80">
                        ({opt})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
