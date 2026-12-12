import { useState } from 'react';
import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function PWAInstallButton() {
  const { t } = useTranslation('common');
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <Button
        variant="secondary"
        size="sm"
        className="w-full"
        leftIcon={<Download className="h-3.5 w-3.5" />}
        onClick={() => void install()}
      >
        {t('app.installApp')}
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          leftIcon={<Download className="h-3.5 w-3.5" />}
          onClick={() => setShowIosGuide(true)}
        >
          {t('app.installIos')}
        </Button>

        <Modal
          open={showIosGuide}
          onClose={() => setShowIosGuide(false)}
          title={t('app.iosGuideTitle')}
          maxWidthClass="max-w-sm"
        >
          <div className="flex flex-col gap-3 text-sm text-[var(--text-secondary)]">
            <p>{t('app.iosGuideStep1')}</p>
            <p>{t('app.iosGuideStep2')}</p>
            <div className="mt-2 flex justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowIosGuide(false)}
              >
                {t('app.close')}
              </Button>
            </div>
          </div>
        </Modal>
      </>
    );
  }

  return null;
}
