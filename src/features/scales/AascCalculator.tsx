import { ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { evaluateAascResult, getSeverityLevel } from './calculators';
import type { AascModifierKey } from './types';

const MODIFIER_KEYS: AascModifierKey[] = [
  'eyebrowsEyelashes',
  'positivePullTest',
  'noResponse6Months',
  'psychosocialImpact',
];

export function AascCalculator() {
  const { t } = useTranslation('scales');
  const draft = useAppStore(selectDraft);
  const toggleAascModifier = useAppStore((s) => s.toggleAascModifier);
  const markAascEvaluated = useAppStore((s) => s.markAascEvaluated);
  const setActiveScale = useAppStore((s) => s.setActiveScale);
  const resetScale = useAppStore((s) => s.resetScale);

  const result = evaluateAascResult(draft.salt, draft.aasc);
  const baseSeverity = getSeverityLevel('aasc', result.baseLevel);
  const finalSeverity = getSeverityLevel('aasc', result.finalLevel);
  const isEvaluated = draft.evaluatedScales.includes('aasc');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('aasc.systemicNote')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('aasc.code')} — {t('aasc.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('aasc.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('aasc.finalGradeLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span
                className={cn(
                  'text-2xl font-bold',
                  finalSeverity.tone === 'mild' && 'text-[var(--status-mild)]',
                  finalSeverity.tone === 'moderate' && 'text-[var(--status-moderate)]',
                  finalSeverity.tone === 'severe' && 'text-[var(--status-severe)]'
                )}
              >
                {t(`aasc.levels.${result.finalLevel}`)}
              </span>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => resetScale('aasc')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Base SALT Grade + Upgrade Summary */}
      <Card padding="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs text-[var(--text-muted)]">
              {t('aasc.baseFromSalt')}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
                SALT {result.saltScore.toFixed(1)}%
              </span>
              <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                ·
              </span>
              <span
                className={cn(
                  'text-sm font-semibold',
                  baseSeverity.tone === 'mild' && 'text-[var(--status-mild)]',
                  baseSeverity.tone === 'moderate' && 'text-[var(--status-moderate)]',
                  baseSeverity.tone === 'severe' && 'text-[var(--status-severe)]'
                )}
              >
                {t(`aasc.levels.${result.baseLevel}`)}
              </span>
              <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                →
              </span>
              <span
                className={cn(
                  'text-xs font-medium',
                  result.upgraded
                    ? 'text-[var(--status-severe)]'
                    : 'text-[var(--text-muted)]'
                )}
              >
                {result.upgraded ? t('aasc.upgradedBadge') : t('aasc.noUpgradeNote')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              onClick={() => setActiveScale('salt')}
            >
              {t('aasc.editSalt')}
            </Button>
            {!isEvaluated ? (
              <Button
                variant="primary"
                size="sm"
                onClick={markAascEvaluated}
              >
                {t('aasc.applyBaseOnly')}
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-clear)] px-2">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {t('aasc.baseApplied')}
              </span>
            )}
          </div>
        </div>
      </Card>

      {/* 4 Clinical Modifiers */}
      <Card padding="md">
        <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          {t('aasc.modifiersTitle')}
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {MODIFIER_KEYS.map((modifier) => {
            const active = draft.aasc[modifier];
            return (
              <button
                key={modifier}
                type="button"
                onClick={() => toggleAascModifier(modifier)}
                aria-pressed={active}
                className={cn(
                  'flex min-h-[52px] items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-left text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                )}
              >
                <span>{t(`aasc.modifiers.${modifier}`)}</span>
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
    </div>
  );
}
