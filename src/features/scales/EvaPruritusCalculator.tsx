import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SliderField } from '../../components/ui/SliderField';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { getSeverityLevel } from './calculators';

const QUICK_STEPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function EvaPruritusCalculator() {
  const { t } = useTranslation('scales');
  const evaPruritus = useAppStore((s) => selectDraft(s).eva_pruritus);
  const setEvaPruritusValue = useAppStore((s) => s.setEvaPruritusValue);
  const resetScale = useAppStore((s) => s.resetScale);

  const severity = getSeverityLevel('eva_pruritus', evaPruritus);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('eva_pruritus.code')} — {t('eva_pruritus.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('eva_pruritus.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('eva_pruritus.scoreLabel')} / 10
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {evaPruritus !== null ? evaPruritus.toFixed(1) : '—'}
              </span>
              {evaPruritus !== null ? (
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
            onClick={() => resetScale('eva_pruritus')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <Card padding="md" className="flex flex-col gap-5">
        <SliderField
          label={t('eva_pruritus.sliderLabel')}
          value={evaPruritus ?? 0}
          min={0}
          max={10}
          step={0.5}
          valueLabel={
            evaPruritus !== null ? `${evaPruritus.toFixed(1)} / 10` : '— / 10'
          }
          onChange={(val) => setEvaPruritusValue(val)}
        />

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>{t('eva_pruritus.anchors.0')}</span>
          <span>{t('eva_pruritus.anchors.5')}</span>
          <span>{t('eva_pruritus.anchors.10')}</span>
        </div>

        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11 border-t border-[var(--border-subtle)] pt-4">
          {QUICK_STEPS.map((step) => {
            const selected = evaPruritus === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => setEvaPruritusValue(step)}
                aria-pressed={selected}
                className={cn(
                  'h-11 sm:h-10 rounded-md border font-mono text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                )}
              >
                {step}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('eva_pruritus.thresholds')}
      </div>
    </div>
  );
}
