import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import {
  selectClinicianProfile,
  selectIsClinicianProfileModalOpen,
  useAppStore,
} from '../../store';

export function ClinicianProfileModal() {
  const { t } = useTranslation('common');
  const isOpen = useAppStore(selectIsClinicianProfileModalOpen);
  const clinicianProfile = useAppStore(selectClinicianProfile);
  const closeModal = useAppStore((s) => s.closeClinicianProfileModal);
  const setClinicianProfile = useAppStore((s) => s.setClinicianProfile);
  const clearClinicianProfile = useAppStore((s) => s.clearClinicianProfile);
  const showToast = useAppStore((s) => s.showToast);

  const [fullName, setFullName] = useState('');
  const [license, setLicense] = useState('');
  const [center, setCenter] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFullName(clinicianProfile.fullName);
    setLicense(clinicianProfile.license);
    setCenter(clinicianProfile.center);
  }, [isOpen, clinicianProfile]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setClinicianProfile({ fullName, license, center });
    closeModal();
    showToast('profile.saved');
    window.setTimeout(() => showToast(null), 2600);
  };

  const handleClear = () => {
    clearClinicianProfile();
    setFullName('');
    setLicense('');
    setCenter('');
  };

  const hasSavedValues = Boolean(
    fullName.trim() || license.trim() || center.trim()
  );

  return (
    <Modal
      open={isOpen}
      onClose={closeModal}
      title={t('profile.title')}
      subtitle={t('profile.subtitle')}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label={t('profile.fullNameLabel')}
          placeholder={t('profile.fullNamePlaceholder')}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label={t('profile.licenseLabel')}
          placeholder={t('profile.licensePlaceholder')}
          value={license}
          onChange={(e) => setLicense(e.target.value)}
        />
        <Input
          label={t('profile.centerLabel')}
          placeholder={t('profile.centerPlaceholder')}
          value={center}
          onChange={(e) => setCenter(e.target.value)}
        />

        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
          {hasSavedValues ? (
            <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
              {t('profile.clear')}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={closeModal}>
              {t('patient.cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t('profile.save')}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
