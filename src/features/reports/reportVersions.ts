import { APP_VERSION, CLINIMETRIC_ENGINE_VERSION } from '../../lib/appInfo';
import type { AssessmentDraft, ClinicalAssessment } from '../scales/types';

export interface ReportVersions {
  appVersion: string;
  engineVersion: string;
}

/**
 * Prefer the versions stamped on the assessment at save time. Reports must
 * describe the rules that actually produced the scores, not the current code.
 * Records saved before versioning fall back to the current constants.
 */
export function getAssessmentVersions(
  assessment: AssessmentDraft | ClinicalAssessment
): ReportVersions {
  const stamped = 'engineVersion' in assessment ? assessment : undefined;

  return {
    appVersion: stamped?.appVersion || APP_VERSION,
    engineVersion: stamped?.engineVersion || CLINIMETRIC_ENGINE_VERSION,
  };
}
