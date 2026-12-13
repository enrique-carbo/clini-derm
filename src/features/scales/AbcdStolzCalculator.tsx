import { Check, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import { calculateAbcdStolzScore, getSeverityLevel } from './calculators';
import type { AbcdColorKey, AbcdStructureKey } from './types';

const ASYMMETRY_OPTIONS = [0, 1, 2] as const;
const BORDER_SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

const COLOR_SWATCHES: { key: AbcdColorKey; hex: string }[] = [
  { key: 'white', hex: '#f8fafc' },
  { key: 'red', hex: '#dc2626' },
  { key: 'lightBrown', hex: '#c28b59' },
  { key: 'darkBrown', hex: '#5c3a21' },
  { key: 'blueGray', hex: '#64748b' },
  { key: 'black', hex: '#0f172a' },
];

const STRUCTURE_KEYS: AbcdStructureKey[] = [
  'network',
  'structureless',
  'streaks',
  'dots',
  'globules',
];

export function AbcdStolzCalculator() {
  const { t } = useTranslation('scales');
  const abcd = useAppStore((s) => selectDraft(s).abcd_stolz);
  const setAbcdAsymmetry = useAppStore((s) => s.setAbcdAsymmetry);
  const setAbcdBorder = useAppStore((s) => s.setAbcdBorder);
  const toggleAbcdColor = useAppStore((s) => s.toggleAbcdColor);
  const toggleAbcdStructure = useAppStore((s) => s.toggleAbcdStructure);
  const resetScale = useAppStore((s) => s.resetScale);

  const tds = calculateAbcdStolzScore(abcd);
  const severity = getSeverityLevel('abcd_stolz', tds);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--accent)]">
            {t('abcd_stolz.profile')}
          </div>
          <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
            {t('abcd_stolz.code')} — {t('abcd_stolz.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('abcd_stolz.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">TDS / 8.9</div>
            <div className="flex items-baseline justify-end gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                {tds.toFixed(2)}
              </span>
              <span
                className={cn(
                  'text-xs font-semibold',
                  severity.tone === 'clear' && 'text-[var(--status-clear)]',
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
            onClick={() => resetScale('abcd_stolz')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* A — Asymmetry */}
        <Card padding="md">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('abcd_stolz.asymmetryTitle')}
            </h3>
            <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
              {(abcd.asymmetry * 1.3).toFixed(1)}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            {t('abcd_stolz.asymmetryDesc')}
          </p>
          <div className="grid grid-cols-1 gap-2">
            {ASYMMETRY_OPTIONS.map((opt) => {
              const selected = abcd.asymmetry === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAbcdAsymmetry(opt)}
                  aria-pressed={selected}
                  className={cn(
                    'flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span>{t(`abcd_stolz.asymmetry${opt}`)}</span>
                  <span className="font-mono tabular-nums">
                    {(opt * 1.3).toFixed(1)}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* B — Border */}
        <Card padding="md">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('abcd_stolz.borderTitle')}
            </h3>
            <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
              {(abcd.border * 0.1).toFixed(1)}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            {t('abcd_stolz.borderDesc')}
          </p>
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
            {BORDER_SEGMENTS.map((seg) => {
              const selected = abcd.border === seg;
              return (
                <button
                  key={seg}
                  type="button"
                  onClick={() => setAbcdBorder(seg)}
                  aria-pressed={selected}
                  className={cn(
                    'h-11 sm:h-10 rounded-md border font-mono text-xs font-semibold transition-colors cursor-pointer',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  {seg}
                </button>
              );
            })}
          </div>
        </Card>

        {/* C — Colors */}
        <Card padding="md">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('abcd_stolz.colorsTitle')}
            </h3>
            <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
              {(Object.values(abcd.colors).filter(Boolean).length * 0.5).toFixed(1)}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            {t('abcd_stolz.colorsDesc')}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {COLOR_SWATCHES.map(({ key, hex }) => {
              const active = abcd.colors[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleAbcdColor(key)}
                  aria-pressed={active}
                  className={cn(
                    'flex min-h-[44px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-[var(--border-strong)]"
                    style={{ backgroundColor: hex }}
                    aria-hidden="true"
                  />
                  <span className="truncate flex-1">{t(`abcd_stolz.colors.${key}`)}</span>
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </Card>

        {/* D — Dermoscopic Structures */}
        <Card padding="md">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('abcd_stolz.structuresTitle')}
            </h3>
            <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
              {(Object.values(abcd.structures).filter(Boolean).length * 0.5).toFixed(1)}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            {t('abcd_stolz.structuresDesc')}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STRUCTURE_KEYS.map((key) => {
              const active = abcd.structures[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleAbcdStructure(key)}
                  aria-pressed={active}
                  className={cn(
                    'flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  <span>{t(`abcd_stolz.structures.${key}`)}</span>
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono">{t('abcd_stolz.formula')}</span>
        <span>{t('abcd_stolz.thresholds')}</span>
      </div>
    </div>
  );
}
