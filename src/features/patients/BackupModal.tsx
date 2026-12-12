import { useRef, useState, type ChangeEvent } from 'react';
import { Download, FileSpreadsheet, Lock, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import {
  BackupValidationError,
  decryptBackupFile,
  downloadEncryptedDatabaseBackup,
  inspectBackupFile,
  type BackupImportMode,
  type CliniDermBackupPayload,
} from '../../db/backup';
import {
  BackupCryptoError,
  MIN_BACKUP_PASSWORD_LENGTH,
  type EncryptedBackupEnvelope,
} from '../../db/backupCrypto';
import { cn } from '../../lib/cn';
import { usePersistentStorage } from '../../hooks/usePersistentStorage';
import {
  selectAssessments,
  selectIsBackupModalOpen,
  selectPatients,
  useAppStore,
} from '../../store';
import { downloadClinicalCsvExport } from '../reports/csvGenerator';

export function BackupModal() {
  const { t } = useTranslation(['common', 'scales']);
  const isOpen = useAppStore(selectIsBackupModalOpen);
  const patients = useAppStore(selectPatients);
  const assessments = useAppStore(selectAssessments);
  const closeBackupModal = useAppStore((s) => s.closeBackupModal);
  const importBackup = useAppStore((s) => s.importBackup);
  const showToast = useAppStore((s) => s.showToast);
  const persistentStorage = usePersistentStorage();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [exportPassword, setExportPassword] = useState('');
  const [exportPasswordConfirm, setExportPasswordConfirm] = useState('');
  const [exportError, setExportError] = useState<string | null>(null);

  const [parsedPayload, setParsedPayload] =
    useState<CliniDermBackupPayload | null>(null);
  const [importEnvelope, setImportEnvelope] =
    useState<EncryptedBackupEnvelope | null>(null);
  const [importPassword, setImportPassword] = useState('');
  const [fileName, setFileName] = useState('');
  const [importMode, setImportMode] = useState<BackupImportMode>('merge');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const flashToast = (key: string) => {
    showToast(key);
    window.setTimeout(() => showToast(null), 2600);
  };

  const describeError = (err: unknown): string => {
    if (err instanceof BackupValidationError || err instanceof BackupCryptoError) {
      return t(`backup.errors.${err.code}`);
    }
    return t('backup.errors.unknown');
  };

  const resetImportState = () => {
    setParsedPayload(null);
    setImportEnvelope(null);
    setImportPassword('');
    setFileName('');
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetImportState();
    setExportPassword('');
    setExportPasswordConfirm('');
    setExportError(null);
    closeBackupModal();
  };

  const handleExport = async () => {
    setExportError(null);

    if (exportPassword.length < MIN_BACKUP_PASSWORD_LENGTH) {
      setExportError(t('backup.passwordTooShort'));
      return;
    }
    if (exportPassword !== exportPasswordConfirm) {
      setExportError(t('backup.passwordMismatch'));
      return;
    }

    setIsProcessing(true);
    try {
      await downloadEncryptedDatabaseBackup(exportPassword);
      setExportPassword('');
      setExportPasswordConfirm('');
      flashToast('backup.exportSuccess');
    } catch (err) {
      setExportError(describeError(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportCsv = () => {
    downloadClinicalCsvExport({
      assessments,
      patients,
      t,
    });
    flashToast('history.csvExported');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrorMsg(null);
    setParsedPayload(null);
    setImportEnvelope(null);
    setImportPassword('');

    if (!file) return;
    setFileName(file.name);

    try {
      const text = await file.text();
      const inspection = inspectBackupFile(text);
      if (inspection.encrypted) {
        setImportEnvelope(inspection.envelope);
      } else {
        setParsedPayload(inspection.payload);
      }
    } catch (err) {
      setErrorMsg(describeError(err));
    }
  };

  const handleDecrypt = async () => {
    if (!importEnvelope) return;
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const payload = await decryptBackupFile(importEnvelope, importPassword);
      setParsedPayload(payload);
      setImportEnvelope(null);
      setImportPassword('');
    } catch (err) {
      setErrorMsg(describeError(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = async () => {
    if (!parsedPayload) return;
    setIsProcessing(true);
    try {
      await importBackup(parsedPayload, importMode);
      resetImportState();
      closeBackupModal();
      flashToast('backup.importSuccess');
    } catch (err) {
      setErrorMsg(describeError(err));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={t('backup.title')}
      subtitle={t('backup.subtitle')}
      maxWidthClass="max-w-lg"
    >
      <div className="flex flex-col gap-5">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
          {t('backup.currentSummary', {
            patients: patients.length,
            assessments: assessments.length,
          })}
        </div>

        {persistentStorage === 'denied' || persistentStorage === 'unsupported' ? (
          <p className="text-[11px] text-[var(--status-moderate)]">
            {t('backup.storageWarning')}
          </p>
        ) : null}

        {/* Export Section */}
        <section className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('backup.exportTitle')}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {t('backup.exportDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label={t('backup.exportPasswordLabel')}
              type="password"
              autoComplete="new-password"
              value={exportPassword}
              onChange={(e) => {
                setExportPassword(e.target.value);
                setExportError(null);
              }}
              hint={t('backup.passwordHint')}
            />
            <Input
              label={t('backup.exportPasswordConfirmLabel')}
              type="password"
              autoComplete="new-password"
              value={exportPasswordConfirm}
              onChange={(e) => {
                setExportPasswordConfirm(e.target.value);
                setExportError(null);
              }}
            />
          </div>

          {exportError ? (
            <div
              role="alert"
              className="rounded-lg border border-[var(--status-severe)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--status-severe)]"
            >
              {exportError}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={() => void handleExport()}
              disabled={isProcessing}
            >
              {t('backup.exportAction')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={handleExportCsv}
              disabled={isProcessing || assessments.length === 0}
            >
              {t('backup.exportCsvAction')}
            </Button>
          </div>
        </section>

        {/* Import Section */}
        <section className="flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t('backup.importTitle')}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {t('backup.importDesc')}
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => fileInputRef.current?.click()}
            >
              {t('backup.selectFile')}
            </Button>
            {fileName ? (
              <span className="truncate font-mono text-xs text-[var(--text-muted)]">
                {fileName}
              </span>
            ) : null}
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-lg border border-[var(--status-severe)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--status-severe)]"
            >
              {errorMsg}
            </div>
          ) : null}

          {importEnvelope ? (
            <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
              <div className="flex items-start gap-2.5">
                <Lock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {t('backup.encryptedFileTitle')}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {t('backup.encryptedFileDesc')}
                  </p>
                </div>
              </div>

              <Input
                label={t('backup.importPasswordLabel')}
                type="password"
                autoComplete="current-password"
                value={importPassword}
                onChange={(e) => setImportPassword(e.target.value)}
              />

              <div className="flex justify-end">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleDecrypt()}
                  disabled={isProcessing || importPassword.length === 0}
                >
                  {t('backup.decryptAction')}
                </Button>
              </div>
            </div>
          ) : null}

          {parsedPayload ? (
            <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
              <div className="text-xs font-medium text-[var(--text-primary)] tabular-nums">
                {t('backup.fileSummary', {
                  patients: parsedPayload.patients.length,
                  assessments: parsedPayload.assessments.length,
                  date: new Date(parsedPayload.exportedAt).toLocaleString(),
                })}
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {t('backup.modeLabel')}
                </span>
                {(
                  [
                    ['merge', t('backup.modeMerge')],
                    ['replace', t('backup.modeReplace')],
                  ] as const
                ).map(([mode, label]) => {
                  const selected = importMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setImportMode(mode)}
                      className={cn(
                        'rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleImport()}
                  disabled={isProcessing}
                >
                  {t('backup.importAction')}
                </Button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </Modal>
  );
}
