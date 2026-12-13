import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SliderField } from '../../components/ui/SliderField';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  SCORAD_EXTENT_MAX,
  evaluateScoradBreakdown,
  getSeverityLevel,
} from './calculators';
import type { ScoradExtentRegionKey, ScoradIntensityKey } from './types';

const EXTENT_REGIONS: ScoradExtentRegionKey[] = [
  'headNeck',
  'anteriorTrunk',
  'posteriorTrunk',
  'rightUpperLimb',
  'leftUpperLimb',
  'rightLowerLimb',
  'leftLowerLimb',
  'genitalia',
];

const INTENSITY_SIGNS: ScoradIntensityKey[] = [
  'erythema',
  'edema',
  'oozing',
  'excoriation',
  'lichenification',
  'dryness',
];

const INTENSITY_STEPS = [0, 1, 2, 3] as const;

export function ScoradCalculator() {
  const { t } = useTranslation('scales');
  const scorad = useAppStore((s) => selectDraft(s).scorad);
  const updateScoradExtent = useAppStore((s) => s.updateScoradExtent);
  const updateScoradIntensity = useAppStore((s) => s.updateScoradIntensity);
  const updateScoradSymptom = useAppStore((s) => s.updateScoradSymptom);
  const resetScale = useAppStore((s) => s.resetScale);

  const breakdown = evaluateScoradBreakdown(scorad);
  const severity = getSeverityLevel('scorad', breakdown.totalScore);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('scorad.code')} — {t('scorad.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('scorad.description')}
          </p>
          <div className="mt-2 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
            {t('scorad.objectiveLabel')}: {breakdown.objectiveScore.toFixed(1)} / 83.0
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / 103.0
            </div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {breakdown.totalScore.toFixed(1)}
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
            onClick={() => resetScale('scorad')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Part A: Extent (0-100%) */}
      <Card padding="md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('scorad.partATitle')}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {t('scorad.partASubtitle')}
            </p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <span className="font-semibold text-[var(--text-primary)]">
              A = {breakdown.extentA.toFixed(1)}%
            </span>
            <span className="mx-1.5 text-[var(--text-muted)]">·</span>
            <span className="font-semibold text-[var(--accent)]">
              A/5 = {(breakdown.extentA / 5).toFixed(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {EXTENT_REGIONS.map((region) => (
            <SliderField
              key={region}
              label={t(`scorad.extentRegions.${region}`)}
              value={scorad.extent[region]}
              min={0}
              max={SCORAD_EXTENT_MAX[region]}
              step={0.5}
              unit="%"
              valueLabel={`${scorad.extent[region].toFixed(1)}% / ${SCORAD_EXTENT_MAX[region]}%`}
              onChange={(val) => updateScoradExtent(region, val)}
            />
          ))}
        </div>
      </Card>

      {/* Part B: Intensity (6 signs, 0-3 each) */}
      <Card padding="md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('scorad.partBTitle')}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {t('scorad.partBSubtitle')}
            </p>
          </div>
          <div className="text-right font-mono text-xs tabular-nums">
            <span className="font-semibold text-[var(--text-primary)]">
              B = {breakdown.intensityB} / 18
            </span>
            <span className="mx-1.5 text-[var(--text-muted)]">·</span>
            <span className="font-semibold text-[var(--accent)]">
              7B/2 = {((7 * breakdown.intensityB) / 2).toFixed(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {INTENSITY_SIGNS.map((sign) => (
            <div
              key={sign}
              className="flex flex-col gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 p-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)]">
                  {t(`scorad.signs.${sign}`)}
                </span>
                <span className="font-mono text-[var(--text-muted)]">
                  {t(`scorad.intensityLevels.${scorad.intensity[sign]}`)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {INTENSITY_STEPS.map((step) => {
                  const selected = scorad.intensity[sign] === step;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => updateScoradIntensity(sign, step)}
                      aria-pressed={selected}
                      className={cn(
                        'h-11 sm:h-9 rounded-md border text-xs font-mono font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      {step}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Part C: Subjective Symptoms (VAS 0-10) */}
      <Card padding="md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t('scorad.partCTitle')}
          </h3>
          <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
            C = {breakdown.subjectiveC.toFixed(1)} / 20.0
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <SliderField
            label={t('scorad.pruritus')}
            value={scorad.pruritus}
            min={0}
            max={10}
            step={0.5}
            valueLabel={`${scorad.pruritus.toFixed(1)} / 10`}
            onChange={(val) => updateScoradSymptom('pruritus', val)}
          />
          <SliderField
            label={t('scorad.sleepLoss')}
            value={scorad.sleepLoss}
            min={0}
            max={10}
            step={0.5}
            valueLabel={`${scorad.sleepLoss.toFixed(1)} / 10`}
            onChange={(val) => updateScoradSymptom('sleepLoss', val)}
          />
        </div>
      </Card>

      <div className="flex flex-col gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono">{t('scorad.formula')}</span>
        <span>{t('scorad.thresholds')}</span>
      </div>
    </div>
  );
}
