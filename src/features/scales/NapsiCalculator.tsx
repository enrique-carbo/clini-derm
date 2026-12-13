import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import { selectDraft, useAppStore } from '../../store';
import {
  FINGER_ORDER,
  calculateNapsiScore,
  calculateSingleNailScore,
  getSeverityLevel,
} from './calculators';
import type { FingerId } from './types';

const QUADRANT_POSITIONS = [
  { index: 0 as const, label: 'Q1', x: 14, y: 14 },
  { index: 1 as const, label: 'Q2', x: 72, y: 14 },
  { index: 2 as const, label: 'Q3', x: 14, y: 78 },
  { index: 3 as const, label: 'Q4', x: 72, y: 78 },
];

export function NapsiCalculator() {
  const { t } = useTranslation('scales');
  const napsi = useAppStore((s) => selectDraft(s).napsi);
  const setNapsiMode = useAppStore((s) => s.setNapsiMode);
  const setNapsiTargetFinger = useAppStore((s) => s.setNapsiTargetFinger);
  const toggleNapsiQuadrant = useAppStore((s) => s.toggleNapsiQuadrant);
  const resetScale = useAppStore((s) => s.resetScale);

  const [activeFinger, setActiveFinger] = useState<FingerId>(napsi.targetFinger);
  const currentFinger = napsi.mode === 'target' ? napsi.targetFinger : activeFinger;
  const activeNail = napsi.nails[currentFinger];
  const nailTotals = calculateSingleNailScore(activeNail.matrix, activeNail.bed);
  const totalScore = calculateNapsiScore(napsi);
  const maxScore = napsi.mode === 'total' ? 80 : 8;
  const severity = getSeverityLevel('napsi', totalScore);

  const selectFinger = (finger: FingerId) => {
    setActiveFinger(finger);
    if (napsi.mode === 'target') {
      setNapsiTargetFinger(finger);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('napsi.code')} — {t('napsi.name')}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('napsi.description')}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-4">
          <div className="text-right">
            <div className="text-xs text-[var(--text-muted)]">
              {t('summary.score')} / {maxScore}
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
            onClick={() => resetScale('napsi')}
          >
            {t('summary.resetScale')}
          </Button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 sm:inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1">
          {(
            [
              ['total', t('napsi.modeTotal')],
              ['target', t('napsi.modeTarget')],
            ] as const
          ).map(([mode, label]) => {
            const active = napsi.mode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setNapsiMode(mode)}
                className={cn(
                  'min-h-[44px] sm:min-h-0 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--surface-raised)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                    : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-[var(--text-muted)]">
          {t('napsi.quadrantHint')}
        </span>
      </div>

      {/* 10-Finger Strip */}
      <div className="grid grid-cols-5 gap-2 lg:grid-cols-10">
        {FINGER_ORDER.map((finger) => {
          const nail = napsi.nails[finger];
          const score = calculateSingleNailScore(nail.matrix, nail.bed).total;
          const isSelected = currentFinger === finger;
          return (
            <button
              key={finger}
              type="button"
              onClick={() => selectFinger(finger)}
              aria-pressed={isSelected}
              className={cn(
                'flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] hover:border-[var(--border-strong)]'
              )}
            >
              <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                {finger}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] truncate w-full">
                {t(`napsi.fingers.${finger}`)}
              </span>
              <span
                className={cn(
                  'font-mono text-xs font-semibold tabular-nums',
                  score > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                )}
              >
                {score}/8
              </span>
            </button>
          );
        })}
      </div>

      {/* Quadrant Scorer for Matrix and Bed */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(
          [
            {
              layer: 'matrix' as const,
              title: t('napsi.matrixTitle'),
              desc: t('napsi.matrixFeatures'),
              scoreLabel: t('napsi.matrixScore'),
              score: nailTotals.matrixScore,
            },
            {
              layer: 'bed' as const,
              title: t('napsi.bedTitle'),
              desc: t('napsi.bedFeatures'),
              scoreLabel: t('napsi.bedScore'),
              score: nailTotals.bedScore,
            },
          ] as const
        ).map((panel) => (
          <Card key={panel.layer} padding="md">
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {panel.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{panel.desc}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-[var(--text-muted)]">
                  {panel.scoreLabel}
                </div>
                <div className="font-mono text-xl font-bold text-[var(--accent)] tabular-nums">
                  {panel.score}/4
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center py-2">
              <div className="relative h-48 w-40 sm:h-44 sm:w-36 rounded-t-[48px] sm:rounded-t-[44px] rounded-b-xl border-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] p-2">
                {/* Lunula visual guide */}
                <div className="pointer-events-none absolute inset-x-6 bottom-2 h-5 rounded-t-full border-t border-[var(--border-strong)] opacity-50" />
                <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1.5">
                  {QUADRANT_POSITIONS.map((q) => {
                    const active = activeNail[panel.layer][q.index];
                    return (
                      <button
                        key={q.label}
                        type="button"
                        onClick={() =>
                          toggleNapsiQuadrant(currentFinger, panel.layer, q.index)
                        }
                        aria-pressed={active}
                        className={cn(
                          'flex flex-col items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        )}
                      >
                        <span>{q.label}</span>
                        <span className="text-[10px] opacity-80">
                          {active ? '1' : '0'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
