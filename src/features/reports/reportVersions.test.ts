import { describe, expect, it } from 'vitest';
import { APP_VERSION, CLINIMETRIC_ENGINE_VERSION } from '../../lib/appInfo';
import { computeSummaryScores } from '../scales/calculators';
import { createInitialDraft } from '../scales/draftFactory';
import type { ClinicalAssessment } from '../scales/types';
import { getAssessmentVersions } from './reportVersions';

function savedAssessment(): ClinicalAssessment {
  const draft = createInitialDraft('patient-1', 'psoriasis');
  return {
    ...draft,
    id: 'assessment-1',
    scores: computeSummaryScores(draft),
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('getAssessmentVersions', () => {
  it('uses current versions for an unsaved draft', () => {
    expect(getAssessmentVersions(createInitialDraft('p', 'psoriasis'))).toEqual({
      appVersion: APP_VERSION,
      engineVersion: CLINIMETRIC_ENGINE_VERSION,
    });
  });

  it('uses the versions stamped at save time', () => {
    expect(
      getAssessmentVersions({
        ...savedAssessment(),
        appVersion: '0.0.9',
        engineVersion: '0.9.0',
      })
    ).toEqual({ appVersion: '0.0.9', engineVersion: '0.9.0' });
  });

  it('falls back to current versions for legacy stored records', () => {
    expect(getAssessmentVersions(savedAssessment())).toEqual({
      appVersion: APP_VERSION,
      engineVersion: CLINIMETRIC_ENGINE_VERSION,
    });
  });
});
