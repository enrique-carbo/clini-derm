import { db } from './database';
import type {
  ClinicalAssessment,
  PatientRecord,
} from '../features/scales/types';

/**
 * Local-only persistence layer.
 *
 * CliniDerm keeps clinical data on the device (IndexedDB). There is no remote
 * backend: every write here stays local until the user exports a backup.
 */

export async function loadInitialClinicalData(): Promise<{
  patients: PatientRecord[];
  assessments: ClinicalAssessment[];
}> {
  const [patients, assessments] = await Promise.all([
    db.patients.orderBy('updatedAt').reverse().toArray(),
    db.assessments.orderBy('visitDate').reverse().toArray(),
  ]);

  return { patients, assessments };
}

export async function persistPatientRecord(patient: PatientRecord): Promise<void> {
  await db.patients.put(patient);
}

export async function removePatientRecord(patientId: string): Promise<void> {
  await db.transaction('rw', db.patients, db.assessments, async () => {
    await db.patients.delete(patientId);
    await db.assessments.where('patientId').equals(patientId).delete();
  });
}

export async function persistAssessmentRecord(
  assessment: ClinicalAssessment
): Promise<void> {
  await db.assessments.put(assessment);
}

export async function removeAssessmentRecord(
  assessmentId: string
): Promise<void> {
  await db.assessments.delete(assessmentId);
}

/** Gives legacy label-based lesions a stable id the first time they are saved. */
export async function backfillLegacyLesionId(
  patientId: string,
  label: string,
  lesionId: string,
  lesionNumber: number
): Promise<string[]> {
  const normalized = label.trim().toLowerCase();
  const rows = await db.assessments
    .where('patientId')
    .equals(patientId)
    .toArray();
  const updated: string[] = [];

  await db.transaction('rw', db.assessments, async () => {
    for (const row of rows) {
      const matches =
        row.pathology === 'dermoscopy' &&
        !row.lesionId &&
        (row.lesionLabel ?? '').trim().toLowerCase() === normalized;
      if (!matches) continue;
      await db.assessments.update(row.id, { lesionId, lesionNumber });
      updated.push(row.id);
    }
  });

  return updated;
}
