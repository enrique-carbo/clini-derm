import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SliderField } from '../../components/ui/SliderField';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  SALT_WEIGHTS,
  calculateSaltScore,
  getSeverityLevel,
} from './calculators';
import type { SaltZoneKey } from './types';

const SALT_ZONES: SaltZoneKey[] = [
  'vertex',
  'occipital',
  'rightTemporal',
  'leftTemporal',
];

function opacityForSaltZone(pct: number): number {
  if (pct <= 0) return 0.08;
  return Math.min(0.88, 0.16 + (pct / 100) * 0.72);
}

export function SaltCalculator() {
  const { t } = useTranslation('scales');
  const salt = useAppStore((s) => selectDraft(s).salt);
  const updateSaltZone = useAppStore((s) => s.updateSaltZone);
  const resetScale = useAppStore((s) => s.resetScale);

  const totalSalt = calculateSaltScore(salt);
  const severity = getSeverityLevel('salt', totalSalt);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('salt.utility')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('salt.code')} — {t('salt.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('salt.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('salt.totalLabel')}
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {totalSalt.toFixed(1)}%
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
            onClick={() => resetScale('salt')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Top-down Scalp Quadrant Schematic */}
        <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>{t('salt.code')} · 40 / 24 / 18 / 18%</span>
            <span className="font-mono tabular-nums">0.0% – 100.0%</span>
          </div>

          <div className="flex items-center justify-center py-3">
            <svg
              viewBox="0 0 240 240"
              className="w-full max-w-[230px] h-auto"
              role="img"
              aria-label={t('salt.name')}
            >
              {/* Vertex (40%) - Anterior / Superior scalp */}
              <path
                d="M 70 46 Q 120 22 170 46 L 170 132 L 70 132 Z"
                fill="var(--accent)"
                fillOpacity={opacityForSaltZone(salt.vertex)}
                stroke="var(--border-strong)"
                strokeWidth="1.5"
              />
              {/* Right Parietal/Temporal (18%) - Viewer left */}
              <path
                d="M 70 46 Q 34 86 42 152 L 70 152 Z"
                fill="var(--accent)"
                fillOpacity={opacityForSaltZone(salt.rightTemporal)}
                stroke="var(--border-strong)"
                strokeWidth="1.5"
              />
              {/* Left Parietal/Temporal (18%) - Viewer right */}
              <path
                d="M 170 46 Q 206 86 198 152 L 170 152 Z"
                fill="var(--accent)"
                fillOpacity={opacityForSaltZone(salt.leftTemporal)}
                stroke="var(--border-strong)"
                strokeWidth="1.5"
              />
              {/* Occipital (24%) - Posterior scalp */}
              <path
                d="M 42 152 L 70 152 L 70 132 L 170 132 L 170 152 L 198 152 Q 186 212 120 214 Q 54 212 42 152 Z"
                fill="var(--accent)"
                fillOpacity={opacityForSaltZone(salt.occipital)}
                stroke="var(--border-strong)"
                strokeWidth="1.5"
              />

              {/* Zone Labels */}
              <text
                x="120"
                y="84"
                textAnchor="middle"
                className="fill-[var(--text-primary)] text-[11px] font-semibold"
              >
                {t('salt.shortZones.vertex')}
              </text>
              <text
                x="120"
                y="102"
                textAnchor="middle"
                className="fill-[var(--text-primary)] font-mono text-[13px] font-bold"
              >
                {salt.vertex}%
              </text>

              <text
                x="120"
                y="174"
                textAnchor="middle"
                className="fill-[var(--text-primary)] text-[11px] font-semibold"
              >
                {t('salt.shortZones.occipital')}
              </text>
              <text
                x="120"
                y="192"
                textAnchor="middle"
                className="fill-[var(--text-primary)] font-mono text-[13px] font-bold"
              >
                {salt.occipital}%
              </text>

              <text
                x="22"
                y="104"
                textAnchor="middle"
                className="fill-[var(--text-secondary)] font-mono text-[10px] font-semibold"
              >
                R {salt.rightTemporal}%
              </text>
              <text
                x="218"
                y="104"
                textAnchor="middle"
                className="fill-[var(--text-secondary)] font-mono text-[10px] font-semibold"
              >
                L {salt.leftTemporal}%
              </text>
            </svg>
          </div>

          <div className="flex flex-col gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
            <div className="font-mono text-[11px] text-[var(--text-secondary)]">
              {t('salt.formula')}
            </div>
            <div>{t('salt.thresholds')}</div>
          </div>
        </Card>

        {/* 4 Weighted Zone Sliders */}
        <Card padding="md" className="lg:col-span-7 flex flex-col justify-between gap-5">
          {SALT_ZONES.map((zone) => {
            const pct = salt[zone];
            const weight = SALT_WEIGHTS[zone];
            const contribution = (pct * weight).toFixed(1);
            return (
              <div
                key={zone}
                className="flex flex-col gap-1.5 border-b border-[var(--border-subtle)] pb-4 last:border-b-0 last:pb-0"
              >
                <SliderField
                  label={t(`salt.zones.${zone}`)}
                  value={pct}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  valueLabel={`${pct}% · ${t('salt.contribution', { value: contribution })}`}
                  onChange={(val) => updateSaltZone(zone, Math.round(val))}
                />
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
