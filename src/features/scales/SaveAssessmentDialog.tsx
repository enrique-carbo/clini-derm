import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

export interface SaveSummaryItem {
  id: string;
  label: string;
  score: string;
}

export interface SaveAssessmentDialogProps {
  open: boolean;
  isSaving: boolean;
  isUpdate: boolean;
  patientName: string;
  visitDate: string;
  scales: SaveSummaryItem[];
  onClose: () => void;
  onConfirm: () => void;
}

export function SaveAssessmentDialog({
  open,
  isSaving,
  isUpdate,
  patientName,
  visitDate,
  scales,
  onClose,
  onConfirm,
}: SaveAssessmentDialogProps) {
  const { t } = useTranslation('common');

  return (
    <Modal
      open={open}
      onClose={isSaving ? () => undefined : onClose}
      title={t('save.title')}
      subtitle={t('save.subtitle')}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col gap-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
          <dt className="text-[var(--text-muted)]">{t('save.patient')}</dt>
          <dd className="text-right font-medium text-[var(--text-primary)]">
            {patientName}
          </dd>
          <dt className="text-[var(--text-muted)]">{t('save.date')}</dt>
          <dd className="text-right font-mono text-[var(--text-primary)]">
            {visitDate}
          </dd>
        </dl>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            {t('save.scales')}
          </span>
          <ul className="flex flex-col divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
            {scales.map((scale) => (
              <li
                key={scale.id}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <span className="text-[var(--text-secondary)]">{scale.label}</span>
                <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {scale.score}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[var(--text-muted)]">{t('save.localNote')}</p>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSaving}>
            {t('patient.cancel')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onConfirm}
            disabled={isSaving}
          >
            {isUpdate ? t('patient.updateVisit') : t('patient.saveVisit')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
