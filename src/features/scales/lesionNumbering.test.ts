import { describe, expect, it } from 'vitest';
import {
  getNextLesionNumber,
  labelShowsNumber,
  numberLesions,
  parseLesionNumber,
  type LesionSource,
} from './lesionNumbering';

const location = {
  x: 82,
  y: 41,
  view: 'anterior' as const,
  region: 'headNeck' as const,
};

function source(label: string, createdAt: string, located = true): LesionSource {
  return { label, location: located ? { ...location } : null, createdAt };
}

describe('parseLesionNumber', () => {
  it('reads the first explicit lesion number', () => {
    expect(parseLesionNumber('Cabeza / Cuello · Nevo #3')).toBe(3);
    expect(parseLesionNumber('Nevo # 12 · Escápula')).toBe(12);
  });

  it('returns null when there is no valid positive number', () => {
    expect(parseLesionNumber('Nevo escápula')).toBeNull();
    expect(parseLesionNumber('Lesión #0')).toBeNull();
  });
});

describe('numberLesions', () => {
  it('keeps explicit numbers regardless of assessment order', () => {
    const labels = ['Nevo #1', 'Nevo #2', 'Nevo #3', 'Nevo #4', 'Nevo #5'];
    const oldestFirst = labels.map((label, i) => source(label, `2026-01-0${i + 1}`));
    const newestFirst = [...oldestFirst].reverse();

    expect(numberLesions(oldestFirst).map((l) => l.number)).toEqual([1, 2, 3, 4, 5]);
    expect(numberLesions(newestFirst).map((l) => l.number)).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not renumber existing lesions when a newer one is saved (regression)', () => {
    const saved = [1, 2, 3, 4, 5].map((n) =>
      source(`Cabeza · Nevo #${n}`, `2026-01-0${n}`)
    );
    const withNewest = [source('Cabeza · Nevo #6', '2026-02-01'), ...saved];

    const numbered = numberLesions(withNewest);
    expect(numbered.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(numbered.find((l) => l.label === 'Cabeza · Nevo #6')?.number).toBe(6);
    expect(numbered.find((l) => l.label === 'Cabeza · Nevo #1')?.number).toBe(1);
  });

  it('offers the next number after the highest existing one', () => {
    const numbered = numberLesions([
      source('Nevo #1', '2026-01-01'),
      source('Nevo #3', '2026-01-02'),
    ]);
    expect(getNextLesionNumber(numbered)).toBe(4);
  });

  it('deduplicates labels case-insensitively and reuses a missing location', () => {
    const numbered = numberLesions([
      source('Nevo #1', '2026-01-02', false),
      source('nevo #1', '2026-01-01', true),
    ]);

    expect(numbered).toHaveLength(1);
    expect(numbered[0].location).not.toBeNull();
  });

  it('orders unnumbered labels by first appearance and assigns stable numbers', () => {
    const numbered = numberLesions([
      source('Nevo escápula', '2026-01-02'),
      source('Nevo brazo', '2026-01-01'),
    ]);
    expect(numbered.map((l) => l.label)).toEqual(['Nevo brazo', 'Nevo escápula']);
    expect(numbered.map((l) => l.number)).toEqual([1, 2]);
  });
});

describe('labelShowsNumber', () => {
  it('detects an already visible number without matching prefixes', () => {
    expect(labelShowsNumber('Nevo #6', 6)).toBe(true);
    expect(labelShowsNumber('Nevo # 6', 6)).toBe(true);
    expect(labelShowsNumber('Nevo #16', 6)).toBe(false);
    expect(labelShowsNumber('Nevo escápula', 1)).toBe(false);
  });
});
