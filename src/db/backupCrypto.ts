/**
 * Password-based encryption for local backups.
 *
 * AES-256-GCM provides both confidentiality and integrity (a wrong password or
 * a tampered file fails to decrypt). The key is derived from the password with
 * PBKDF2-HMAC-SHA256 and a random salt, so the password itself is never stored.
 *
 * Everything here relies on the Web Crypto API, which browsers only expose in
 * a secure context (HTTPS or localhost). `BackupCryptoError` surfaces that as
 * `encryption_unavailable` instead of silently exporting plaintext.
 */

export const ENCRYPTED_BACKUP_FORMAT = 'cliniderm-encrypted-backup';

/** OWASP 2023 recommendation for PBKDF2-HMAC-SHA256. */
export const DEFAULT_KDF_ITERATIONS = 600_000;

export const MIN_BACKUP_PASSWORD_LENGTH = 8;

const SALT_BYTES = 16;
const IV_BYTES = 12;
const MIN_ENVELOPE_ITERATIONS = 10_000;
const MAX_ENVELOPE_ITERATIONS = 5_000_000;

export type BackupCryptoErrorCode =
  | 'encryption_unavailable'
  | 'weak_password'
  | 'invalid_envelope'
  | 'decrypt_failed';

export class BackupCryptoError extends Error {
  readonly code: BackupCryptoErrorCode;

  constructor(code: BackupCryptoErrorCode) {
    super(code);
    this.code = code;
    this.name = 'BackupCryptoError';
  }
}

export interface EncryptedBackupEnvelope {
  app: 'cliniderm';
  format: typeof ENCRYPTED_BACKUP_FORMAT;
  encryption: {
    version: 1;
    algorithm: 'AES-GCM';
    kdf: 'PBKDF2';
    hash: 'SHA-256';
    iterations: number;
    salt: string;
    iv: string;
  };
  payload: string;
}

export interface EncryptOptions {
  /** Only meant for tests; production always uses DEFAULT_KDF_ITERATIONS. */
  iterations?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new BackupCryptoError('encryption_unavailable');
  }
  return subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array<ArrayBuffer> {
  let binary: string;
  try {
    binary = atob(value);
  } catch {
    throw new BackupCryptoError('invalid_envelope');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function normalizePassword(password: string): Uint8Array<ArrayBuffer> {
  // NFKC keeps accented or composed passwords working across devices.
  const encoded = new TextEncoder().encode(password.normalize('NFKC'));
  const bytes = new Uint8Array(encoded.length);
  bytes.set(encoded);
  return bytes;
}

async function deriveAesKey(
  subtle: SubtleCrypto,
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<CryptoKey> {
  const keyMaterial = await subtle.importKey(
    'raw',
    normalizePassword(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export function isEncryptedBackupEnvelope(
  value: unknown
): value is EncryptedBackupEnvelope {
  if (!isRecord(value)) return false;
  if (value.app !== 'cliniderm' || value.format !== ENCRYPTED_BACKUP_FORMAT) {
    return false;
  }
  if (typeof value.payload !== 'string' || value.payload.length === 0) {
    return false;
  }

  const encryption = value.encryption;
  if (!isRecord(encryption)) return false;

  return (
    encryption.version === 1 &&
    encryption.algorithm === 'AES-GCM' &&
    encryption.kdf === 'PBKDF2' &&
    encryption.hash === 'SHA-256' &&
    typeof encryption.iterations === 'number' &&
    Number.isInteger(encryption.iterations) &&
    encryption.iterations >= MIN_ENVELOPE_ITERATIONS &&
    encryption.iterations <= MAX_ENVELOPE_ITERATIONS &&
    typeof encryption.salt === 'string' &&
    typeof encryption.iv === 'string'
  );
}

export async function encryptJsonWithPassword(
  value: unknown,
  password: string,
  options: EncryptOptions = {}
): Promise<EncryptedBackupEnvelope> {
  if (password.length < MIN_BACKUP_PASSWORD_LENGTH) {
    throw new BackupCryptoError('weak_password');
  }

  const subtle = getSubtle();
  const iterations = options.iterations ?? DEFAULT_KDF_ITERATIONS;
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveAesKey(subtle, password, salt, iterations);
  const plaintext = new TextEncoder().encode(JSON.stringify(value));
  const ciphertext = await subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  );

  return {
    app: 'cliniderm',
    format: ENCRYPTED_BACKUP_FORMAT,
    encryption: {
      version: 1,
      algorithm: 'AES-GCM',
      kdf: 'PBKDF2',
      hash: 'SHA-256',
      iterations,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
    },
    payload: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptJsonFromEnvelope(
  envelope: EncryptedBackupEnvelope,
  password: string
): Promise<unknown> {
  if (!isEncryptedBackupEnvelope(envelope)) {
    throw new BackupCryptoError('invalid_envelope');
  }

  const subtle = getSubtle();
  const salt = base64ToBytes(envelope.encryption.salt);
  const iv = base64ToBytes(envelope.encryption.iv);

  if (salt.length < 8 || iv.length !== IV_BYTES) {
    throw new BackupCryptoError('invalid_envelope');
  }

  const key = await deriveAesKey(
    subtle,
    password,
    salt,
    envelope.encryption.iterations
  );

  try {
    const plaintext = await subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      base64ToBytes(envelope.payload)
    );
    return JSON.parse(new TextDecoder().decode(plaintext)) as unknown;
  } catch (error) {
    if (error instanceof BackupCryptoError) throw error;
    throw new BackupCryptoError('decrypt_failed');
  }
}
