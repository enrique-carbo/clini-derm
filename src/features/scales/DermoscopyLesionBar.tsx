import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/cn';
import {
  selectAssessments,
  selectDraft,
  selectSelectedPatientId,
  useAppStore,
} from '../../store';
import {
  DEFAULT_REGION_COORDS,
  DermoscopyBodyMapSvg,
  type SavedLesionMarker,
} from './DermoscopyBodyMapSvg';
import {
  getNextLesionNumber,
  labelShowsNumber,
  numberLesions,
  type NumberedLesion,
} from './lesionNumbering';
import type { LesionLocation, LesionRegionKey } from './types';

const QUICK_REGION_KEYS: LesionRegionKey[] = [
  'headNeck',
  'anteriorTrunk',
  'back',
  'upperLimb',
  'lowerLimb',
  'acral',
];

interface ExistingLesionItem {
  label: string;
  location: LesionLocation | null;
  number: number;
  lesionId: string | null;
}

export function DermoscopyLesionBar() {
  const { t } = useTranslation('common');
  const draft = useAppStore(selectDraft);
  const assessments = useAppStore(selectAssessments);
  const selectedPatientId = useAppStore(selectSelectedPatientId);
  const updateDraftMeta = useAppStore((s) => s.updateDraftMeta);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isMapExpanded, setIsMapExpanded] = useState(true);

  const lesionValue = draft.lesionLabel ?? '';
  const activeLocation = draft.lesionLocation ?? null;

  const { existingLesions, svgMarkers } = useMemo(() => {
    if (!selectedPatientId) {
      return {
        existingLesions: [] as ExistingLesionItem[],
        svgMarkers: [] as SavedLesionMarker[],
      };
    }

    const numbered: NumberedLesion[] = numberLesions(
      assessments
        .filter(
          (a) => a.patientId === selectedPatientId && a.pathology === 'dermoscopy'
        )
        .map((a) => ({
          label: a.lesionLabel ?? '',
          location: a.lesionLocation ?? null,
          createdAt: a.createdAt,
          lesionId: a.lesionId,
          lesionNumber: a.lesionNumber,
        }))
    );

    const list: ExistingLesionItem[] = numbered.map((lesion) => ({
      label: lesion.label,
      location: lesion.location,
      number: lesion.number,
      lesionId: lesion.lesionId,
    }));

    const markers: SavedLesionMarker[] = numbered.flatMap((lesion) =>
      lesion.location
        ? [
            {
              index: lesion.number,
              label: lesion.label,
              location: lesion.location,
              lesionId: lesion.lesionId ?? undefined,
            },
          ]
        : []
    );

    return { existingLesions: list, svgMarkers: markers };
  }, [assessments, selectedPatientId]);

  const nextLesionNumber =
    existingLesions.reduce((max, lesion) => Math.max(max, lesion.number), 0) + 1;

  const computeLesionMeta = (region: LesionRegionKey) => {
    const regionText = t(`lesion.regions.${region}`);
    const trimmed = lesionValue.trim();
    const lesionId = draft.lesionId ?? crypto.randomUUID();
    const lesionNumber = draft.lesionNumber ?? nextLesionNumber;

    const resolveLabel = (): string => {
      if (!trimmed) {
        return `${regionText} · ${t('lesion.defaultName')} #${lesionNumber}`;
      }
      for (const key of QUICK_REGION_KEYS) {
        const candidatePrefix = `${t(`lesion.regions.${key}`)} ·`;
        if (trimmed.toLowerCase().startsWith(candidatePrefix.toLowerCase())) {
          const suffix = trimmed.slice(candidatePrefix.length).trim();
          return suffix ? `${regionText} · ${suffix}` : `${regionText} · `;
        }
      }
      return lesionValue;
    };

    return { label: resolveLabel(), lesionId, lesionNumber };
  };

  const handlePickSvgLocation = (location: LesionLocation) => {
    updateDraftMeta({
      lesionLocation: location,
      ...computeLesionMeta(location.region),
    });
  };

  const handleQuickRegion = (regionKey: LesionRegionKey) => {
    const defaultCoords = DEFAULT_REGION_COORDS[regionKey];
    const nextLocation: LesionLocation =
      activeLocation?.region === regionKey
        ? activeLocation
        : {
            x: defaultCoords.x,
            y: defaultCoords.y,
            view: defaultCoords.view,
            region: regionKey,
          };

    updateDraftMeta({
      lesionLocation: nextLocation,
      ...computeLesionMeta(regionKey),
    });
    inputRef.current?.focus();
  };

  const handleSelectExistingLesion = (item: ExistingLesionItem) => {
    updateDraftMeta({
      lesionLabel: item.label,
      lesionLocation: item.location ? { ...item.location } : null,
      lesionId: item.lesionId ?? crypto.randomUUID(),
      lesionNumber: item.number,
    });
  };

  return (
    <Card padding="md" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin
            className="h-4 w-4 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {t('lesion.label')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsMapExpanded((prev) => !prev)}
          aria-expanded={isMapExpanded}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>
            {isMapExpanded ? t('lesion.hideMap') : t('lesion.showMap')}
          </span>
          {isMapExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Hybrid SVG Body Map (divided regions + native <g>/<circle> markers) */}
        {isMapExpanded ? (
          <div className="lg:col-span-5 flex flex-col items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40 p-3">
            <DermoscopyBodyMapSvg
              activeLocation={activeLocation}
              activeLabel={lesionValue}
              markers={svgMarkers}
              onPickLocation={handlePickSvgLocation}
              onSelectMarker={(marker) =>
                handleSelectExistingLesion({
                  label: marker.label,
                  location: marker.location,
                  number: marker.index,
                  lesionId: marker.lesionId ?? null,
                })
              }
            />
            <div className="flex w-full items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-muted)]">
              <span className="truncate">
                {activeLocation
                  ? t('lesion.pinnedRegion', {
                      region: t(`lesion.regions.${activeLocation.region}`),
                    })
                  : t('lesion.mapHint')}
              </span>
              {activeLocation ? (
                <button
                  type="button"
                  onClick={() => updateDraftMeta({ lesionLocation: null })}
                  className="shrink-0 font-medium text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {t('lesion.clearPin')}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Lesion Label Input, Quick Regions & Prior Patient Lesions */}
        <div
          className={cn(
            'flex flex-col gap-3',
            isMapExpanded ? 'lg:col-span-7' : 'lg:col-span-12'
          )}
        >
          <div>
            <label
              htmlFor="dermoscopy-lesion-label"
              className="sr-only"
            >
              {t('lesion.label')}
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="dermoscopy-lesion-label"
                type="text"
                value={lesionValue}
                onChange={(e) => updateDraftMeta({ lesionLabel: e.target.value })}
                placeholder={t('lesion.placeholder')}
                className="h-11 sm:h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] pl-3 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {lesionValue || activeLocation ? (
                <button
                  type="button"
                  onClick={() =>
                    updateDraftMeta({ lesionLabel: '', lesionLocation: null })
                  }
                  aria-label={t('lesion.clear')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              {t('lesion.helper')}
            </p>
          </div>

          {/* Quick Anatomical Site Buttons (synchronized with SVG regions) */}
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_REGION_KEYS.map((key) => {
              const isRegionActive = activeLocation?.region === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleQuickRegion(key)}
                  aria-pressed={isRegionActive}
                  className={cn(
                    'min-h-[44px] sm:min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                    isRegionActive
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {t(`lesion.regions.${key}`)}
                </button>
              );
            })}
          </div>

          {/* Previously Tracked Lesions for Active Patient */}
          {existingLesions.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3">
              <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1">
                {t('lesion.existingTitle')}
              </span>
              {existingLesions.map((item) => {
                const active =
                  lesionValue.trim().toLowerCase() === item.label.toLowerCase();
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSelectExistingLesion(item)}
                    aria-pressed={active}
                    className={cn(
                      'min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    )}
                  >
                    {!labelShowsNumber(item.label, item.number) ? (
                      <span className="font-mono text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                        #{item.number}
                      </span>
                    ) : null}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
