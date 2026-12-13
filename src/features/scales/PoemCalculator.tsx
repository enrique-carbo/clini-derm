import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { calculatePoemScore, getSeverityLevel } from './calculators';
import type { PoemAnswerValue, PoemKey } from './types';

const POEM_ITEMS: PoemKey[] = [
  'itch',
  'sleep',
  'bleeding',
  'weeping',
  'cracking',
  'flaking',
  'dryness',
];

const ANSWER_OPTIONS: PoemAnswerValue[] = [0, 1, 2, 3, 4];

export function PoemCalculator() {
  const { t } = useTranslation('scales');
  const poem = useAppStore((s) => selectDraft(s).poem);
  const updatePoemItem = useAppStore((s) => s.updatePoemItem);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalScore = calculatePoemScore(poem);
  const severity = getSeverityLevel('poem', totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('poem.code')} — {t('poem.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('poem.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 28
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
            onClick={() => resetScale('poem')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="text-xs font-medium text-[var(--text-secondary)]">
        {t('poem.timeframe')}
      </div>

      <Card padding="none" className="divide-y divide-[var(--border-subtle)]">
        {POEM_ITEMS.map((itemKey) => {
          const currentVal = poem[itemKey];
          return (
            <div key={itemKey} className="flex flex-col gap-3 px-4 py-4 sm:px-5">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {t(`poem.questions.${itemKey}`)}
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {ANSWER_OPTIONS.map((opt) => {
                  const selected = currentVal === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updatePoemItem(itemKey, opt)}
                      aria-pressed={selected}
                      className={cn(
                        'flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      <span>{t(`poem.answers.${opt}`)}</span>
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

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('poem.thresholds')}
      </div>
    </div>
  );
}
