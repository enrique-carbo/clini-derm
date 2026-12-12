import type { AssessmentDraft, ClinicalAssessment } from './types';

/**
 * Whether the draft contains anything the user entered, regardless of whether
 * it has already been saved.
 */
export function hasDraftContent(draft: AssessmentDraft): boolean {
  return (
    draft.evaluatedScales.length > 0 ||
    draft.notes.trim() !== '' ||
    (draft.lesionLabel ?? '').trim() !== '' ||
    draft.lesionLocation !== null
  );
}

/**
 * Whether the editor currently holds changes that are not in the saved
 * assessment yet. A saved but untouched draft is not "unsaved": discarding it
 * would not lose clinical data.
 */
export function hasUnsavedChanges(
  draft: AssessmentDraft,
  assessments: ClinicalAssessment[]
): boolean {
  if (!draft.id) {
    return hasDraftContent(draft);
  }

  const saved = assessments.find((assessment) => assessment.id === draft.id);
  if (!saved) {
    return hasDraftContent(draft);
  }

  return (Object.keys(draft) as (keyof AssessmentDraft)[]).some((key) => {
    if (key === 'id') return false;
    return JSON.stringify(draft[key]) !== JSON.stringify(saved[key]);
  });
}
