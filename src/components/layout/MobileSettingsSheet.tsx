import { useTranslation } from 'react-i18next';
import { selectIsMobileSettingsOpen, useAppStore } from '../../store';
import { Modal } from '../ui/Modal';
import { SidebarControls } from './Sidebar';

export function MobileSettingsSheet() {
  const { t } = useTranslation('common');
  const isOpen = useAppStore(selectIsMobileSettingsOpen);
  const closeMobileSettings = useAppStore((s) => s.closeMobileSettings);

  return (
    <Modal
      open={isOpen}
      onClose={closeMobileSettings}
      title={t('nav.settings')}
      subtitle={t('app.subtitle')}
      maxWidthClass="max-w-md"
    >
      <SidebarControls onAfterSelect={closeMobileSettings} />
    </Modal>
  );
}
