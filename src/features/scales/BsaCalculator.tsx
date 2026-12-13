import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SliderField } from '../../components/ui/SliderField';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  BSA_REGION_MAX,
  calculateBsaScore,
  getSeverityLevel,
} from './calculators';
import type { BsaRegionKey } from './types';

const BSA_REGIONS: BsaRegionKey[] = [
  'headNeck',
  'anteriorTrunk',
  'posteriorTrunk',
  'upperLimbs',
  'lowerLimbs',
  'genitalia',
];

function opacityForRegion(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0.08;
  return Math.min(0.85, 0.18 + (value / max) * 0.67);
}

export function BsaCalculator() {
  const { t } = useTranslation('scales');
  const bsa = useAppStore((s) => selectDraft(s).bsa);
  const updateBsaRegion = useAppStore((s) => s.updateBsaRegion);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalBsa = calculateBsaScore(bsa);
  const severity = getSeverityLevel('bsa', totalBsa);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('bsa.code')} — {t('bsa.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('bsa.description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('bsa.totalLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {totalBsa.toFixed(1)}%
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
            onClick={() => resetScale('bsa')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-3">
            <span>{t('bsa.palmsEquivalent', { palms: totalBsa.toFixed(1) })}</span>
            <span className="font-mono">0% – 100%</span>
          </div>

          <div className="flex items-center justify-center py-2">
            <svg
              viewBox="0 0 280 260"
              className="w-full max-w-[280px] h-auto"
              role="img"
              aria-label={t('bsa.name')}
            >
              {/* Anterior View */}
              <g transform="translate(15, 10)">
                {/* Head */}
                <circle
                  cx="55"
                  cy="24"
                  r="16"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.headNeck, BSA_REGION_MAX.headNeck)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Anterior Trunk */}
                <rect
                  x="33"
                  y="44"
                  width="44"
                  height="72"
                  rx="6"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(
                    bsa.anteriorTrunk,
                    BSA_REGION_MAX.anteriorTrunk
                  )}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Genitalia */}
                <polygon
                  points="47,118 63,118 55,130"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.genitalia, BSA_REGION_MAX.genitalia)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Upper Limbs */}
                <rect
                  x="13"
                  y="46"
                  width="15"
                  height="68"
                  rx="6"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.upperLimbs, BSA_REGION_MAX.upperLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                <rect
                  x="82"
                  y="46"
                  width="15"
                  height="68"
                  rx="6"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.upperLimbs, BSA_REGION_MAX.upperLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Lower Limbs */}
                <rect
                  x="33"
                  y="132"
                  width="19"
                  height="96"
                  rx="7"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.lowerLimbs, BSA_REGION_MAX.lowerLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                <rect
                  x="58"
                  y="132"
                  width="19"
                  height="96"
                  rx="7"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.lowerLimbs, BSA_REGION_MAX.lowerLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
              </g>

              {/* Posterior View */}
              <g transform="translate(155, 10)">
                {/* Head */}
                <circle
                  cx="55"
                  cy="24"
                  r="16"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.headNeck, BSA_REGION_MAX.headNeck)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Posterior Trunk */}
                <rect
                  x="33"
                  y="44"
                  width="44"
                  height="78"
                  rx="6"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(
                    bsa.posteriorTrunk,
                    BSA_REGION_MAX.posteriorTrunk
                  )}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Upper Limbs */}
                <rect
                  x="13"
                  y="46"
                  width="15"
                  height="68"
                  rx="6"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.upperLimbs, BSA_REGION_MAX.upperLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                <rect
                  x="82"
                  y="46"
                  width="15"
                  height="68"
                  rx="6"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.upperLimbs, BSA_REGION_MAX.upperLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                {/* Lower Limbs */}
                <rect
                  x="33"
                  y="132"
                  width="19"
                  height="96"
                  rx="7"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.lowerLimbs, BSA_REGION_MAX.lowerLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
                <rect
                  x="58"
                  y="132"
                  width="19"
                  height="96"
                  rx="7"
                  fill="var(--accent)"
                  fillOpacity={opacityForRegion(bsa.lowerLimbs, BSA_REGION_MAX.lowerLimbs)}
                  stroke="var(--border-strong)"
                  strokeWidth="1.5"
                />
              </g>
            </svg>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
            {t('bsa.thresholds')}
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-7 flex flex-col justify-between gap-4">
          {BSA_REGIONS.map((region) => (
            <SliderField
              key={region}
              label={t(`bsa.regions.${region}`)}
              value={bsa[region]}
              min={0}
              max={BSA_REGION_MAX[region]}
              step={0.5}
              unit="%"
              valueLabel={`${bsa[region].toFixed(1)}% / ${BSA_REGION_MAX[region]}%`}
              onChange={(val) => updateBsaRegion(region, val)}
            />
          ))}
        </Card>
      </div>
    </div>
  );
}
