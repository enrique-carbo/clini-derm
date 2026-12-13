import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { calculateIhs4Score, getSeverityLevel } from './calculators';
import type { Ihs4Data } from './types';

const IHS4_ITEMS: Array<{
  key: keyof Ihs4Data;
  weight: 1 | 2 | 4;
}> = [
  { key: 'nodules', weight: 1 },
  { key: 'abscesses', weight: 2 },
  { key: 'drainingTunnels', weight: 4 },
];

export function Ihs4Calculator() {
  const { t } = useTranslation('scales');
  const ihs4 = useAppStore((s) => selectDraft(s).ihs4);
  const updateIhs4Field = useAppStore((s) => s.updateIhs4Field);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalScore = calculateIhs4Score(ihs4);
  const severity = getSeverityLevel('ihs4', totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('ihs4.code')} — {t('ihs4.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('ihs4.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')}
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
            onClick={() => resetScale('ihs4')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {IHS4_ITEMS.map(({ key, weight }) => {
          const count = ihs4[key];
          const contribution = count * weight;

          return (
            <Card
              key={key}
              padding="md"
              className="flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`ihs4.${key}`)}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[var(--accent)] shrink-0">
                    {t(`ihs4.${key}Weight`)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {t(`ihs4.${key}Desc`)}
                </p>
              </div>

              <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => updateIhs4Field(key, Math.max(0, count - 1))}
                    disabled={count <= 0}
                    aria-label={`Decrease ${t(`ihs4.${key}`)}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <input
                    type="number"
                    min={0}
                    max={999}
                    inputMode="numeric"
                    aria-label={t(`ihs4.${key}`)}
                    value={count}
                    onChange={(e) => {
                      const parsed = Number.parseInt(e.target.value, 10);
                      updateIhs4Field(key, Number.isNaN(parsed) ? 0 : parsed);
                    }}
                    className="h-11 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] text-center font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => updateIhs4Field(key, count + 1)}
                    aria-label={`Increase ${t(`ihs4.${key}`)}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="text-right font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                  {t('ihs4.subtotal', { value: contribution })}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono">{t('ihs4.formula')}</span>
        <span>{t('ihs4.thresholds')}</span>
      </div>
    </div>
  );
}
