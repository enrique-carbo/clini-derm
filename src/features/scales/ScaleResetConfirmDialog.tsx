import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { selectPendingScaleReset, useAppStore } from '../../store';

export function ScaleResetConfirmDialog() {
  const { t } = useTranslation(['common', 'scales']);
  const pendingScale = useAppStore(selectPendingScaleReset);
  const confirmScaleReset = useAppStore((s) => s.confirmScaleReset);
  const cancelScaleReset = useAppStore((s) => s.cancelScaleReset);

  return (
    <ConfirmDialog
      open={pendingScale !== null}
      title={t('common:discard.scaleTitle')}
      description={t('common:discard.scaleBody', {
        scale: pendingScale ? t(`scales:${pendingScale}.code`) : '',
      })}
      confirmLabel={t('common:discard.confirmResetScale')}
      cancelLabel={t('common:patient.cancel')}
      tone="danger"
      onConfirm={confirmScaleReset}
      onCancel={cancelScaleReset}
    />
  );
}
