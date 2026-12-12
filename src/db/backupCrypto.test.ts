import { describe, expect, it } from 'vitest';
import {
  BackupCryptoError,
  DEFAULT_KDF_ITERATIONS,
  decryptJsonFromEnvelope,
  encryptJsonWithPassword,
  isEncryptedBackupEnvelope,
} from './backupCrypto';

const PASSWORD = 'correct horse battery';
const FAST = { iterations: 10_000 };

const payload = {
  app: 'cliniderm',
  schemaVersion: 1,
  exportedAt: '2026-01-01T00:00:00.000Z',
  patients: [{ id: 'p1', fullName: 'Paciente Secreto', recordId: 'HC-1' }],
  assessments: [],
};

async function encryptFast() {
  return encryptJsonWithPassword(payload, PASSWORD, FAST);
}

describe('encryptJsonWithPassword', () => {
  it('produces a valid encrypted envelope without plaintext', async () => {
    const envelope = await encryptFast();

    expect(isEncryptedBackupEnvelope(envelope)).toBe(true);
    expect(envelope.encryption.algorithm).toBe('AES-GCM');
    expect(envelope.encryption.kdf).toBe('PBKDF2');
    expect(envelope.encryption.iterations).toBe(FAST.iterations);

    const serialized = JSON.stringify(envelope);
    expect(serialized).not.toContain('Paciente Secreto');
    expect(serialized).not.toContain('fullName');
  });

  it('uses the production KDF iteration count by default', () => {
    expect(DEFAULT_KDF_ITERATIONS).toBeGreaterThanOrEqual(600_000);
  });

  it('rejects weak passwords', async () => {
    await expect(
      encryptJsonWithPassword(payload, 'short', FAST)
    ).rejects.toMatchObject({ code: 'weak_password' });
  });
});

describe('decryptJsonFromEnvelope', () => {
  it('round-trips the original payload', async () => {
    const envelope = await encryptFast();
    await expect(decryptJsonFromEnvelope(envelope, PASSWORD)).resolves.toEqual(
      payload
    );
  });

  it('fails with the wrong password', async () => {
    const envelope = await encryptFast();
    await expect(
      decryptJsonFromEnvelope(envelope, 'wrong password')
    ).rejects.toMatchObject({ code: 'decrypt_failed' });
  });

  it('fails when the ciphertext is tampered with', async () => {
    const envelope = await encryptFast();
    const last = envelope.payload.at(-1);
    const tampered = {
      ...envelope,
      payload:
        envelope.payload.slice(0, -1) + (last === 'A' ? 'B' : 'A'),
    };

    await expect(
      decryptJsonFromEnvelope(tampered, PASSWORD)
    ).rejects.toBeInstanceOf(BackupCryptoError);
  });

  it('fails on a malformed envelope', async () => {
    await expect(
      decryptJsonFromEnvelope(
        {
          app: 'cliniderm',
          format: 'cliniderm-encrypted-backup',
          encryption: {
            version: 1,
            algorithm: 'AES-GCM',
            kdf: 'PBKDF2',
            hash: 'SHA-256',
            iterations: 10_000,
            salt: 'not-base64!!',
            iv: 'not-base64!!',
          },
          payload: 'abc',
        },
        PASSWORD
      )
    ).rejects.toMatchObject({ code: 'invalid_envelope' });
  });
});

describe('isEncryptedBackupEnvelope', () => {
  it('rejects foreign or downgraded envelopes', () => {
    expect(isEncryptedBackupEnvelope(null)).toBe(false);
    expect(isEncryptedBackupEnvelope({ app: 'cliniderm' })).toBe(false);
    expect(
      isEncryptedBackupEnvelope({
        app: 'cliniderm',
        format: 'cliniderm-encrypted-backup',
        encryption: {
          version: 1,
          algorithm: 'AES-GCM',
          kdf: 'PBKDF2',
          hash: 'SHA-256',
          iterations: 1,
          salt: 'c2FsdA==',
          iv: 'aXZpdml2aXZpdg==',
        },
        payload: 'abc',
      })
    ).toBe(false);
  });
});
