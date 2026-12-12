import { db } from './database';
import {
  decryptJsonFromEnvelope,
  encryptJsonWithPassword,
  isEncryptedBackupEnvelope,
  type EncryptedBackupEnvelope,
} from './backupCrypto';
import type { ClinicalAssessment, PatientRecord } from '../features/scales/types';

export interface CliniDermBackupPayload {
  app: 'cliniderm';
  schemaVersion: 1;
  exportedAt: string;
  patients: PatientRecord[];
  assessments: ClinicalAssessment[];
}

export type BackupErrorCode =
  | 'invalid_json'
  | 'invalid_format'
  | 'unsupported_version';

export class BackupValidationError extends Error {
  readonly code: BackupErrorCode;

  constructor(code: BackupErrorCode) {
    super(code);
    this.code = code;
    this.name = 'BackupValidationError';
  }
}

export type BackupImportMode = 'merge' | 'replace';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidPatient(value: unknown): value is PatientRecord {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.fullName === 'string' &&
    typeof value.recordId === 'string' &&
    (typeof value.age === 'number' || value.age === null) &&
    (value.sex === 'F' || value.sex === 'M' || value.sex === 'O') &&
    typeof value.treatment === 'string'
  );
}

function isValidAssessment(value: unknown): value is ClinicalAssessment {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.patientId === 'string' &&
    (value.pathology === 'psoriasis' ||
      value.pathology === 'atopic_dermatitis' ||
      value.pathology === 'dermoscopy' ||
      value.pathology === 'alopecia_areata' ||
      value.pathology === 'hidradenitis_suppurativa' ||
      value.pathology === 'chronic_urticaria' ||
      value.pathology === 'acne' ||
      value.pathology === 'vitiligo') &&
    typeof value.visitDate === 'string' &&
    isRecord(value.scores) &&
    isRecord(value.pasi) &&
    isRecord(value.bsa) &&
    isRecord(value.dlqi) &&
    isRecord(value.napsi) &&
    (value.lesionLocation === undefined ||
      value.lesionLocation === null ||
      isRecord(value.lesionLocation)) &&
    Array.isArray(value.evaluatedScales)
  );
}

export async function createDatabaseBackupPayload(): Promise<CliniDermBackupPayload> {
  const [patients, assessments] = await Promise.all([
    db.patients.toArray(),
    db.assessments.toArray(),
  ]);

  return {
    app: 'cliniderm',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    patients,
    assessments,
  };
}

export async function downloadEncryptedDatabaseBackup(
  password: string
): Promise<void> {
  const payload = await createDatabaseBackupPayload();
  const envelope = await encryptJsonWithPassword(payload, password);
  const json = JSON.stringify(envelope, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `cliniderm-backup-${dateStamp}.encrypted.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function validateBackupPayload(parsed: unknown): CliniDermBackupPayload {
  if (!isRecord(parsed) || parsed.app !== 'cliniderm') {
    throw new BackupValidationError('invalid_format');
  }

  if (parsed.schemaVersion !== 1) {
    throw new BackupValidationError('unsupported_version');
  }

  if (!Array.isArray(parsed.patients) || !Array.isArray(parsed.assessments)) {
    throw new BackupValidationError('invalid_format');
  }

  if (
    !parsed.patients.every(isValidPatient) ||
    !parsed.assessments.every(isValidAssessment)
  ) {
    throw new BackupValidationError('invalid_format');
  }

  return {
    app: 'cliniderm',
    schemaVersion: 1,
    exportedAt:
      typeof parsed.exportedAt === 'string'
        ? parsed.exportedAt
        : new Date().toISOString(),
    patients: parsed.patients,
    assessments: parsed.assessments,
  };
}

export function parseAndValidateBackupJson(rawText: string): CliniDermBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new BackupValidationError('invalid_json');
  }

  return validateBackupPayload(parsed);
}

export type BackupFileInspection =
  | { encrypted: false; payload: CliniDermBackupPayload }
  | { encrypted: true; envelope: EncryptedBackupEnvelope };

/**
 * Detects whether a file is an encrypted envelope or a legacy plain backup.
 * Plain backups keep importing for backwards compatibility.
 */
export function inspectBackupFile(rawText: string): BackupFileInspection {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new BackupValidationError('invalid_json');
  }

  if (isEncryptedBackupEnvelope(parsed)) {
    return { encrypted: true, envelope: parsed };
  }

  return { encrypted: false, payload: validateBackupPayload(parsed) };
}

export async function decryptBackupFile(
  envelope: EncryptedBackupEnvelope,
  password: string
): Promise<CliniDermBackupPayload> {
  const decrypted = await decryptJsonFromEnvelope(envelope, password);
  return validateBackupPayload(decrypted);
}

export async function applyDatabaseBackup(
  payload: CliniDermBackupPayload,
  mode: BackupImportMode
): Promise<void> {
  await db.transaction('rw', db.patients, db.assessments, async () => {
    if (mode === 'replace') {
      await db.patients.clear();
      await db.assessments.clear();
    }

    if (payload.patients.length > 0) {
      await db.patients.bulkPut(payload.patients);
    }

    if (payload.assessments.length > 0) {
      await db.assessments.bulkPut(payload.assessments);
    }
  });
}
