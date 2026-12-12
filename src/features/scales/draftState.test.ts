import { describe, expect, it } from 'vitest';
import { computeSummaryScores } from './calculators';
import { createInitialDraft } from './draftFactory';
import { hasDraftContent, hasUnsavedChanges } from './draftState';
import type { AssessmentDraft, ClinicalAssessment } from './types';

function emptyDraft(): AssessmentDraft {
  return createInitialDraft('patient-1', 'psoriasis');
}

function savedAssessment(draft: AssessmentDraft): ClinicalAssessment {
  return {
    ...draft,
    id: 'assessment-1',
    scores: computeSummaryScores(draft),
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function withHeadErythema(
  draft: AssessmentDraft,
  erythema: 1 | 2 | 3 | 4
): AssessmentDraft {
  return {
    ...draft,
    pasi: {
      ...draft.pasi,
      head: { ...draft.pasi.head, erythema },
    },
  };
}

describe('hasDraftContent', () => {
  it('is false for an untouched draft', () => {
    expect(hasDraftContent(emptyDraft())).toBe(false);
  });

  it('detects notes, lesions and evaluated scales', () => {
    expect(hasDraftContent({ ...emptyDraft(), notes: 'Observación' })).toBe(true);
    expect(
      hasDraftContent({
        ...emptyDraft(),
        lesionLocation: {
          x: 10,
          y: 20,
          view: 'anterior',
          region: 'headNeck',
        },
      })
    ).toBe(true);
    expect(
      hasDraftContent({ ...emptyDraft(), evaluatedScales: ['pasi'] })
    ).toBe(true);
  });
});

describe('hasUnsavedChanges', () => {
  it('is false when there is nothing to lose', () => {
    expect(hasUnsavedChanges(emptyDraft(), [])).toBe(false);
  });

  it('is true for an unsaved draft with content', () => {
    expect(hasUnsavedChanges({ ...emptyDraft(), notes: 'Pendiente' }, [])).toBe(
      true
    );
  });

  it('is false right after saving (draft equals stored assessment)', () => {
    const draft = withHeadErythema(
      { ...emptyDraft(), evaluatedScales: ['pasi' as const] },
      1
    );
    const saved = savedAssessment(draft);
    const editorDraft = { ...draft, id: saved.id };

    expect(hasUnsavedChanges(editorDraft, [saved])).toBe(false);
  });

  it('detects edits made after saving', () => {
    const draft = { ...emptyDraft(), evaluatedScales: ['pasi' as const] };
    const saved = savedAssessment(draft);

    expect(
      hasUnsavedChanges({ ...draft, id: saved.id, notes: 'Cambio' }, [saved])
    ).toBe(true);
    expect(
      hasUnsavedChanges(
        { ...withHeadErythema(draft, 2), id: saved.id },
        [saved]
      )
    ).toBe(true);
  });

  it('treats a missing saved record as unsaved content', () => {
    expect(
      hasUnsavedChanges(
        { ...emptyDraft(), id: 'deleted', notes: 'Huérfano' },
        []
      )
    ).toBe(true);
  });
});
