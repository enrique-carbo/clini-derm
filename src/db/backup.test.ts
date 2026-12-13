import { describe, expect, it } from 'vitest';
import {
  BackupValidationError,
  decryptBackupFile,
  inspectBackupFile,
  parseAndValidateBackupJson,
  type CliniDermBackupPayload,
} from './backup';
import {
  BackupCryptoError,
  encryptJsonWithPassword,
} from './backupCrypto';

const payload: CliniDermBackupPayload = {
  app: 'cliniderm',
  schemaVersion: 1,
  exportedAt: '2026-01-01T00:00:00.000Z',
  patients: [
    {
      id: 'p1',
      fullName: 'Paciente Backup',
      recordId: 'HC-1',
      age: null,
      sex: 'F',
      treatment: '',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  assessments: [
    {
      id: 'a1',
      patientId: 'p1',
      pathology: 'psoriasis',
      visitDate: '2026-01-01',
      notes: '',
      scores: { pasi: 0 } as CliniDermBackupPayload['assessments'][number]['scores'],
      pasi: { head: { erythema: 0, induration: 0, desquamation: 0, area: 0 } },
      bsa: {},
      dlqi: {},
      napsi: {},
      evaluatedScales: ['pasi'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
} as CliniDermBackupPayload;

describe('parseAndValidateBackupJson', () => {
  it('accepts a valid legacy plain backup', () => {
    expect(parseAndValidateBackupJson(JSON.stringify(payload))).toEqual(payload);
  });

  it('rejects malformed JSON, foreign files and unsupported versions', () => {
    expect(() => parseAndValidateBackupJson('{')).toThrowError(
      BackupValidationError
    );
    expect(() =>
      parseAndValidateBackupJson(JSON.stringify({ ...payload, app: 'otra' }))
    ).toThrowError(expect.objectContaining({ code: 'invalid_format' }));
    expect(() =>
      parseAndValidateBackupJson(JSON.stringify({ ...payload, schemaVersion: 2 }))
    ).toThrowError(expect.objectContaining({ code: 'unsupported_version' }));
  });
});

describe('inspectBackupFile', () => {
  it('detects plain and encrypted files', async () => {
    expect(inspectBackupFile(JSON.stringify(payload))).toEqual({
      encrypted: false,
      payload,
    });

    const envelope = await encryptJsonWithPassword(payload, 'clave-segura-2026', {
      iterations: 10_000,
    });
    const inspection = inspectBackupFile(JSON.stringify(envelope));
    expect(inspection.encrypted).toBe(true);
  });
});

describe('decryptBackupFile', () => {
  it('round-trips an encrypted backup', async () => {
    const envelope = await encryptJsonWithPassword(payload, 'clave-segura-2026', {
      iterations: 10_000,
    });
    await expect(decryptBackupFile(envelope, 'clave-segura-2026')).resolves.toEqual(
      payload
    );
  });

  it('fails with the wrong password', async () => {
    const envelope = await encryptJsonWithPassword(payload, 'clave-segura-2026', {
      iterations: 10_000,
    });
    await expect(
      decryptBackupFile(envelope, 'clave-incorrecta')
    ).rejects.toBeInstanceOf(BackupCryptoError);
  });
});
