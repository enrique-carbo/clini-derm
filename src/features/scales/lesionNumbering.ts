import type { LesionLocation } from './types';

/**
 * Stable numbering for dermoscopy lesions.
 *
 * Lesions are identified by their label (case-insensitive), which may carry an
 * explicit number such as "Cabeza / Cuello · Nevo #3". Numbers must survive new
 * saves and reloads, so they are derived from the label itself and never from
 * the position of the assessment in the (date-sorted) list.
 */

export interface LesionSource {
  label: string;
  location: LesionLocation | null;
  createdAt?: string;
  lesionId?: string;
  lesionNumber?: number;
}

export interface NumberedLesion {
  key: string;
  lesionId: string | null;
  label: string;
  location: LesionLocation | null;
  number: number;
  explicitNumber: number | null;
}

const LESION_NUMBER_PATTERN = /#\s*(\d+)/;

export function parseLesionNumber(label: string): number | null {
  const match = LESION_NUMBER_PATTERN.exec(label);
  if (!match) return null;
  const value = Number.parseInt(match[1], 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function labelShowsNumber(label: string, number: number): boolean {
  return new RegExp(`#\\s*${number}(?!\\d)`).test(label);
}

export function lesionIdentityKey(lesion: {
  lesionId?: string;
  lesionLabel?: string;
}): string {
  return lesion.lesionId
    ? `id:${lesion.lesionId}`
    : (lesion.lesionLabel ?? '').trim().toLowerCase();
}

export function isSameLesion(
  a: { lesionId?: string; lesionLabel?: string },
  b: { lesionId?: string; lesionLabel?: string }
): boolean {
  if (a.lesionId && b.lesionId) return a.lesionId === b.lesionId;

  // Legacy records without an id still match by label.
  return lesionIdentityKey(a) === lesionIdentityKey(b);
}

export function numberLesions(sources: LesionSource[]): NumberedLesion[] {
  const byKey = new Map<
    string,
    {
      lesionId: string | null;
      label: string;
      location: LesionLocation | null;
      createdAt: string;
      explicitNumber: number | null;
    }
  >();

  for (const source of sources) {
    const label = source.label.trim();
    if (!label) continue;
    const key = source.lesionId
      ? `id:${source.lesionId}`
      : `label:${label.toLowerCase()}`;
    const createdAt = source.createdAt ?? '';
    const explicitNumber = source.lesionNumber ?? parseLesionNumber(label);
    const existing = byKey.get(key);

    if (!existing) {
      byKey.set(key, {
        lesionId: source.lesionId ?? null,
        label,
        location: source.location,
        createdAt,
        explicitNumber,
      });
      continue;
    }
    // Keep the first label seen but enrich the entry with any location,
    // earlier creation timestamp or explicit number found later.
    if (!existing.location && source.location) {
      existing.location = source.location;
    }
    if (createdAt && (!existing.createdAt || createdAt < existing.createdAt)) {
      existing.createdAt = createdAt;
    }
    if (explicitNumber !== null && existing.explicitNumber === null) {
      existing.explicitNumber = explicitNumber;
    }
  }

  const entries = [...byKey.entries()].map(([key, value]) => ({
    key,
    ...value,
  }));

  entries.sort((a, b) => {
    if (a.explicitNumber !== null && b.explicitNumber !== null) {
      return (
        a.explicitNumber - b.explicitNumber ||
        a.label.localeCompare(b.label, 'es', { sensitivity: 'base' })
      );
    }
    if (a.explicitNumber !== null) return -1;
    if (b.explicitNumber !== null) return 1;
    // Unnumbered labels get a deterministic order based on when the lesion
    // first appeared, so later visits never renumber older lesions.
    return (
      a.createdAt.localeCompare(b.createdAt) ||
      a.label.localeCompare(b.label, 'es', { sensitivity: 'base' })
    );
  });

  const used = new Set<number>();
  let nextFree = 1;

  const numbered = entries.map<NumberedLesion>((entry) => {
    let number: number;
    if (entry.explicitNumber !== null && !used.has(entry.explicitNumber)) {
      number = entry.explicitNumber;
    } else {
      while (used.has(nextFree)) nextFree += 1;
      number = nextFree;
    }
    used.add(number);
    return {
      key: entry.key,
      lesionId: entry.lesionId,
      label: entry.label,
      location: entry.location,
      number,
      explicitNumber: entry.explicitNumber,
    };
  });

  return numbered.sort((a, b) => a.number - b.number);
}

export function getNextLesionNumber(lesions: NumberedLesion[]): number {
  return lesions.reduce((max, lesion) => Math.max(max, lesion.number), 0) + 1;
}
