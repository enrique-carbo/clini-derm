import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { LesionLocation, LesionRegionKey } from './types';

export interface SavedLesionMarker {
  index: number;
  label: string;
  location: LesionLocation;
  lesionId?: string;
}

export const DEFAULT_REGION_COORDS: Record<
  LesionRegionKey,
  { x: number; y: number; view: 'anterior' | 'posterior' }
> = {
  headNeck: { x: 82, y: 41, view: 'anterior' },
  anteriorTrunk: { x: 82, y: 98, view: 'anterior' },
  back: { x: 238, y: 98, view: 'posterior' },
  upperLimb: { x: 49, y: 104, view: 'anterior' },
  lowerLimb: { x: 70, y: 188, view: 'anterior' },
  acral: { x: 42, y: 149, view: 'anterior' },
};

const POSTERIOR_OFFSET_X = 156;

const POSTERIOR_REGION_COORDS: Record<
  Exclude<LesionRegionKey, 'anteriorTrunk'>,
  { x: number; y: number }
> = {
  headNeck: { x: 82 + POSTERIOR_OFFSET_X, y: 41 },
  back: { x: 82 + POSTERIOR_OFFSET_X, y: 98 },
  upperLimb: { x: 49 + POSTERIOR_OFFSET_X, y: 104 },
  lowerLimb: { x: 70 + POSTERIOR_OFFSET_X, y: 188 },
  acral: { x: 42 + POSTERIOR_OFFSET_X, y: 149 },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getSvgPoint(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const ctm = svg.getScreenCTM();
  if (ctm) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return {
      x: clamp(Math.round(transformed.x * 10) / 10, 4, 316),
      y: clamp(Math.round(transformed.y * 10) / 10, 4, 268),
    };
  }
  const rect = svg.getBoundingClientRect();
  const x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 320;
  const y = ((clientY - rect.top) / Math.max(rect.height, 1)) * 272;
  return {
    x: clamp(Math.round(x * 10) / 10, 4, 316),
    y: clamp(Math.round(y * 10) / 10, 4, 268),
  };
}

interface DermoscopyBodyMapSvgProps {
  activeLocation: LesionLocation | null;
  activeLabel: string;
  markers: SavedLesionMarker[];
  onPickLocation: (location: LesionLocation) => void;
  onSelectMarker: (marker: SavedLesionMarker) => void;
}

export function DermoscopyBodyMapSvg({
  activeLocation,
  activeLabel,
  markers,
  onPickLocation,
  onSelectMarker,
}: DermoscopyBodyMapSvgProps) {
  const { t } = useTranslation('common');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hovered, setHovered] = useState<{
    region: LesionRegionKey;
    view: 'anterior' | 'posterior';
  } | null>(null);

  const normalizedActiveLabel = activeLabel.trim().toLowerCase();

  const handleRegionClick = (
    event: MouseEvent<SVGGElement>,
    region: LesionRegionKey,
    view: 'anterior' | 'posterior'
  ) => {
    const svg = svgRef.current;
    if (!svg) return;
    const point = getSvgPoint(svg, event.clientX, event.clientY);
    onPickLocation({
      x: point.x,
      y: point.y,
      view,
      region,
    });
  };

  const handleRegionKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    region: LesionRegionKey,
    view: 'anterior' | 'posterior'
  ) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (view === 'anterior') {
      const coords = DEFAULT_REGION_COORDS[region];
      onPickLocation({
        x: coords.x,
        y: coords.y,
        view: 'anterior',
        region,
      });
    } else if (region !== 'anteriorTrunk') {
      const coords = POSTERIOR_REGION_COORDS[region];
      onPickLocation({
        x: coords.x,
        y: coords.y,
        view: 'posterior',
        region,
      });
    }
  };

  const regionStyle = (
    region: LesionRegionKey,
    view: 'anterior' | 'posterior'
  ) => {
    const isActive =
      activeLocation?.region === region && activeLocation?.view === view;
    const isHovered = hovered?.region === region && hovered?.view === view;

    if (isActive) {
      return {
        fill: 'var(--accent)',
        fillOpacity: 0.2,
        stroke: 'var(--accent)',
        strokeWidth: 1.5,
      };
    }
    if (isHovered) {
      return {
        fill: 'var(--accent)',
        fillOpacity: 0.11,
        stroke: 'var(--accent)',
        strokeWidth: 1.35,
      };
    }
    return {
      fill: 'var(--surface-subtle)',
      fillOpacity: 1,
      stroke: 'var(--border-strong)',
      strokeWidth: 1.25,
    };
  };

  const renderSilhouetteRegions = (view: 'anterior' | 'posterior') => {
    const trunkRegion: LesionRegionKey =
      view === 'anterior' ? 'anteriorTrunk' : 'back';
    const viewLabel =
      view === 'anterior' ? t('lesion.anterior') : t('lesion.posterior');

    return (
      <>
        {/* Head & Neck */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`${viewLabel} — ${t('lesion.regions.headNeck')}`}
          onClick={(e) => handleRegionClick(e, 'headNeck', view)}
          onKeyDown={(e) => handleRegionKeyDown(e, 'headNeck', view)}
          onMouseEnter={() => setHovered({ region: 'headNeck', view })}
          onMouseLeave={() => setHovered(null)}
          className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          {...regionStyle('headNeck', view)}
        >
          <title>{`${viewLabel} · ${t('lesion.regions.headNeck')}`}</title>
          <path d="M 75 53 C 70 49 68 44 68 38 C 68 28 74 22 82 22 C 90 22 96 28 96 38 C 96 44 94 49 89 53 L 89 64 L 75 64 Z" />
          {view === 'posterior' ? (
            <path
              d="M 73 34 Q 82 28 91 34"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="0.9"
              strokeDasharray="2 2"
              pointerEvents="none"
            />
          ) : null}
        </g>

        {/* Anterior Trunk or Back */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`${viewLabel} — ${t(`lesion.regions.${trunkRegion}`)}`}
          onClick={(e) => handleRegionClick(e, trunkRegion, view)}
          onKeyDown={(e) => handleRegionKeyDown(e, trunkRegion, view)}
          onMouseEnter={() => setHovered({ region: trunkRegion, view })}
          onMouseLeave={() => setHovered(null)}
          className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          {...regionStyle(trunkRegion, view)}
        >
          <title>{`${viewLabel} · ${t(`lesion.regions.${trunkRegion}`)}`}</title>
          <path d="M 57 67 Q 70 64 82 64 Q 94 64 107 67 L 104 104 Q 106 122 105 135 L 82 149 L 59 135 Q 58 122 60 104 Z" />
          {view === 'posterior' ? (
            <line
              x1="82"
              y1="68"
              x2="82"
              y2="138"
              stroke="var(--border-strong)"
              strokeWidth="0.9"
              strokeDasharray="2.5 2.5"
              pointerEvents="none"
            />
          ) : (
            <path
              d="M 67 84 Q 82 88 97 84"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="0.85"
              opacity="0.65"
              pointerEvents="none"
            />
          )}
        </g>

        {/* Upper Limbs (Left & Right Arms) */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`${viewLabel} — ${t('lesion.regions.upperLimb')}`}
          onClick={(e) => handleRegionClick(e, 'upperLimb', view)}
          onKeyDown={(e) => handleRegionKeyDown(e, 'upperLimb', view)}
          onMouseEnter={() => setHovered({ region: 'upperLimb', view })}
          onMouseLeave={() => setHovered(null)}
          className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          {...regionStyle('upperLimb', view)}
        >
          <title>{`${viewLabel} · ${t('lesion.regions.upperLimb')}`}</title>
          <path d="M 56 67 L 46 104 L 39 139 L 49 141 L 56 106 L 59 86 Z" />
          <path d="M 108 67 L 118 104 L 125 139 L 115 141 L 108 106 L 105 86 Z" />
        </g>

        {/* Lower Limbs (Left & Right Legs) */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`${viewLabel} — ${t('lesion.regions.lowerLimb')}`}
          onClick={(e) => handleRegionClick(e, 'lowerLimb', view)}
          onKeyDown={(e) => handleRegionKeyDown(e, 'lowerLimb', view)}
          onMouseEnter={() => setHovered({ region: 'lowerLimb', view })}
          onMouseLeave={() => setHovered(null)}
          className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          {...regionStyle('lowerLimb', view)}
        >
          <title>{`${viewLabel} · ${t('lesion.regions.lowerLimb')}`}</title>
          <path d="M 59 136 L 81 149 L 77 194 L 75 241 L 64 241 L 61 194 Z" />
          <path d="M 105 136 L 83 149 L 87 194 L 89 241 L 100 241 L 103 194 Z" />
        </g>

        {/* Acral / Nail Sites (Hands & Feet) */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`${viewLabel} — ${t('lesion.regions.acral')}`}
          onClick={(e) => handleRegionClick(e, 'acral', view)}
          onKeyDown={(e) => handleRegionKeyDown(e, 'acral', view)}
          onMouseEnter={() => setHovered({ region: 'acral', view })}
          onMouseLeave={() => setHovered(null)}
          className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          {...regionStyle('acral', view)}
        >
          <title>{`${viewLabel} · ${t('lesion.regions.acral')}`}</title>
          {/* Left & Right Hands */}
          <path d="M 39 140 L 35 152 L 40 158 L 48 155 L 49 142 Z" />
          <path d="M 125 140 L 129 152 L 124 158 L 116 155 L 115 142 Z" />
          {/* Left & Right Feet */}
          <path d="M 64 242 L 75 242 L 76 255 L 60 255 L 61 248 Z" />
          <path d="M 100 242 L 89 242 L 88 255 L 104 255 L 103 248 Z" />
        </g>
      </>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 272"
      className="w-full max-w-[290px] h-auto select-none"
      role="group"
      aria-label={t('lesion.mapTitle')}
    >
      {/* View Titles */}
      <text
        x="82"
        y="13"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="600"
        fill="var(--text-muted)"
      >
        {t('lesion.anterior')}
      </text>
      <text
        x="238"
        y="13"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="600"
        fill="var(--text-muted)"
      >
        {t('lesion.posterior')}
      </text>

      {/* Center Hairline Divider */}
      <line
        x1="160"
        y1="14"
        x2="160"
        y2="260"
        stroke="var(--border-subtle)"
        strokeWidth="1"
      />

      {/* Anterior Regions */}
      <g>{renderSilhouetteRegions('anterior')}</g>

      {/* Posterior Regions */}
      <g transform={`translate(${POSTERIOR_OFFSET_X}, 0)`}>
        {renderSilhouetteRegions('posterior')}
      </g>

      {/* Saved Prior Lesion Markers (native SVG <g> + <circle> + <text>) */}
      <g>
        {markers.map((marker) => {
          const isSelected =
            normalizedActiveLabel.length > 0 &&
            normalizedActiveLabel === marker.label.trim().toLowerCase();

          return (
            <g
              key={marker.label}
              transform={`translate(${marker.location.x}, ${marker.location.y})`}
              role="button"
              tabIndex={0}
              aria-label={marker.label}
              onClick={(e) => {
                e.stopPropagation();
                onSelectMarker(marker);
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                e.stopPropagation();
                onSelectMarker(marker);
              }}
              className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <title>{marker.label}</title>
              <circle r="11" fill="transparent" />
              <circle
                r="6.5"
                fill={isSelected ? 'var(--accent)' : 'var(--surface-raised)'}
                stroke={isSelected ? 'var(--surface-raised)' : 'var(--text-primary)'}
                strokeWidth="1.5"
              />
              <text
                y="2.7"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="700"
                fill={isSelected ? '#ffffff' : 'var(--text-primary)'}
                style={{ fontVariantNumeric: 'tabular-nums' }}
                pointerEvents="none"
              >
                {marker.index}
              </text>
            </g>
          );
        })}
      </g>

      {/* Active Draft Lesion Marker (native SVG <g> + <circle>) */}
      {activeLocation ? (
        <g
          transform={`translate(${activeLocation.x}, ${activeLocation.y})`}
          pointerEvents="none"
        >
          <circle
            r="10.5"
            fill="var(--accent)"
            fillOpacity="0.16"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <circle
            r="4"
            fill="var(--accent)"
            stroke="var(--surface-raised)"
            strokeWidth="1.5"
          />
        </g>
      ) : null}
    </svg>
  );
}
