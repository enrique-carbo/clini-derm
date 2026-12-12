import { useEffect, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import {
  selectEditingPatientId,
  selectIsPatientModalOpen,
  selectPatients,
  useAppStore,
} from '../../store';

export function PatientModal() {
  const { t } = useTranslation('common');
  const isOpen = useAppStore(selectIsPatientModalOpen);
  const editingPatientId = useAppStore(selectEditingPatientId);
  const patients = useAppStore(selectPatients);

  const closePatientModal = useAppStore((s) => s.closePatientModal);
  const upsertPatient = useAppStore((s) => s.upsertPatient);
  const deletePatient = useAppStore((s) => s.deletePatient);

  const editingPatient = editingPatientId
    ? patients.find((p) => p.id === editingPatientId)
    : undefined;

  const [fullName, setFullName] = useState('');
  const [recordId, setRecordId] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<'F' | 'M' | 'O'>('F');
  const [treatment, setTreatment] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingPatient) {
      setFullName(editingPatient.fullName);
      setRecordId(editingPatient.recordId);
      setAge(editingPatient.age !== null ? String(editingPatient.age) : '');
      setSex(editingPatient.sex);
      setTreatment(editingPatient.treatment);
    } else {
      setFullName('');
      setRecordId('');
      setAge('');
      setSex('F');
      setTreatment('');
    }
  }, [isOpen, editingPatient]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    await upsertPatient({
      id: editingPatient?.id,
      fullName,
      recordId,
      age: age ? Number(age) : null,
      sex,
      treatment,
    });
    closePatientModal();
  };

  const handleDelete = async () => {
    if (!editingPatient) return;
    await deletePatient(editingPatient.id);
    closePatientModal();
  };

  return (
    <Modal
      open={isOpen}
      onClose={closePatientModal}
      title={editingPatient ? t('patient.editPatient') : t('patient.newPatient')}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
        <Input
          label={t('patient.fullName')}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          autoFocus
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={t('patient.recordId')}
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
          />
          <Input
            label={t('patient.age')}
            type="number"
            min={0}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
          <Select
            label={t('patient.sex')}
            value={sex}
            onChange={(e) => setSex(e.target.value as 'F' | 'M' | 'O')}
            options={[
              { value: 'F', label: t('patient.sexF') },
              { value: 'M', label: t('patient.sexM') },
              { value: 'O', label: t('patient.sexO') },
            ]}
          />
        </div>

        <Input
          label={t('patient.treatment')}
          value={treatment}
          onChange={(e) => setTreatment(e.target.value)}
          placeholder={t('patient.treatmentPlaceholder')}
        />

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          {editingPatient ? (
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => void handleDelete()}
            >
              {t('patient.delete')}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={closePatientModal}>
              {t('patient.cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t('patient.savePatient')}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
