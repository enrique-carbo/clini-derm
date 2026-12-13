import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SliderField } from '../../components/ui/SliderField';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  VASI_DEPIGMENTATION_STEPS,
  VASI_REGION_MAX_HANDS,
  VASI_REGION_ORDER,
  calculateVasiRegionSubtotal,
  evaluateVasiBreakdown,
  getSeverityLevel,
} from './calculators';
import type { VasiRegionKey } from './types';

function stepForRegion(region: VasiRegionKey): number {
  return region === 'headNeck' || region === 'hands' || region === 'feet'
    ? 0.1
    : 0.5;
}

export function VasiCalculator() {
  const { t } = useTranslation('scales');
  const vasi = useAppStore((s) => selectDraft(s).vasi);
  const updateVasiRegion = useAppStore((s) => s.updateVasiRegion);
  const resetScale = useAppStore((s) => s.resetScale);

  const { totalScore, facialScore } = evaluateVasiBreakdown(vasi);
  const severity = getSeverityLevel('vasi', totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('vasi.code')} — {t('vasi.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('vasi.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-5">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('vasi.facialLabel')}
            </div>
            <div className="font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {facialScore.toFixed(2)}
            </div>
          </div>

          <div className="text-right border-l border-[var(--border-subtle)] pl-4">
            <div className="text-xs text-[var(--text-muted)]">
              {t('vasi.totalLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {totalScore.toFixed(2)}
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
            onClick={() => resetScale('vasi')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {VASI_REGION_ORDER.map((region) => {
          const data = vasi[region];
          const maxHands = VASI_REGION_MAX_HANDS[region];
          const subtotal = calculateVasiRegionSubtotal(region, vasi);

          return (
            <Card key={region} padding="md" className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(`vasi.regions.${region}`)}
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {t('vasi.maxHands', { max: maxHands })}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {t('vasi.subtotal')}
                  </div>
                  <div className="font-mono text-lg font-semibold text-[var(--accent)] tabular-nums">
                    {subtotal.toFixed(2)}
                  </div>
                </div>
              </div>

              <SliderField
                label={t('vasi.handUnits')}
                value={data.handUnits}
                min={0}
                max={maxHands}
                step={stepForRegion(region)}
                valueLabel={`${data.handUnits.toFixed(1)} / ${maxHands} ${t('vasi.handUnitsShort')}`}
                onChange={(val) =>
                  updateVasiRegion(region, { handUnits: val })
                }
              />

              <div className="flex flex-col gap-1.5 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    {t('vasi.depigmentation')}
                  </span>
                  <span className="font-mono text-[var(--text-muted)] truncate">
                    {t(`vasi.depigmentationLabels.${data.depigmentation}`)}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {VASI_DEPIGMENTATION_STEPS.map((step) => {
                    const selected = data.depigmentation === step;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() =>
                          updateVasiRegion(region, { depigmentation: step })
                        }
                        aria-pressed={selected}
                        className={cn(
                          'h-11 sm:h-9 rounded-md border text-xs font-mono font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] tabular-nums',
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        )}
                      >
                        {step}%
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono">{t('vasi.formula')}</span>
        <span>{t('vasi.thresholds')}</span>
      </div>
    </div>
  );
}
