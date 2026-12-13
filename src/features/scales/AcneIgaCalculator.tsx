import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { getSeverityLevel } from './calculators';
import type { AcneIgaValue } from './types';

const ACNE_IGA_VALUES: Exclude<AcneIgaValue, null>[] = [0, 1, 2, 3, 4];

export function AcneIgaCalculator() {
  const { t } = useTranslation('scales');
  const acneIga = useAppStore((s) => selectDraft(s).acne_iga);
  const setAcneIgaValue = useAppStore((s) => s.setAcneIgaValue);
  const resetScale = useAppStore((s) => s.resetScale);

  const severity = getSeverityLevel('acne_iga', acneIga);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('acne_iga.code')} — {t('acne_iga.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('acne_iga.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 4
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {acneIga !== null ? acneIga : '—'}
              </span>
              {acneIga !== null ? (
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
              ) : null}
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => resetScale('acne_iga')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div
        className="flex flex-col gap-2.5"
        role="radiogroup"
        aria-label={t('acne_iga.name')}
      >
        {ACNE_IGA_VALUES.map((val) => {
          const selected = acneIga === val;
          return (
            <button
              key={val}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setAcneIgaValue(val)}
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
                    'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                  )}
                >
                  {val}
                </span>
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`acne_iga.options.${val}.title`)}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {t(`acne_iga.options.${val}.desc`)}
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
        {t('acne_iga.targetNote')}
      </div>
    </div>
  );
}
