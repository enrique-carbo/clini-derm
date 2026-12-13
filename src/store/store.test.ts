import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db/database';
import { createInitialDraft } from '../features/scales/draftFactory';
import { useAppStore } from './index';

beforeEach(async () => {
  await db.patients.clear();
  await db.assessments.clear();
  localStorage.clear();
  useAppStore.setState({
    patients: [],
    assessments: [],
    selectedPatientId: '',
    draft: createInitialDraft('', 'psoriasis'),
    pendingScaleReset: null,
  });
});

describe('saveDraftAssessment', () => {
  it('does not save an empty evaluation', async () => {
    const result = await useAppStore.getState().saveDraftAssessment();
    expect(result).toBeNull();
    expect(await db.assessments.count()).toBe(0);
  });

  it('saves an evaluated scale with version stamps', async () => {
    const patient = await useAppStore.getState().upsertPatient({
      fullName: 'Paciente Store',
      recordId: 'HC-S',
      age: null,
      sex: 'F',
      treatment: '',
    });

    useAppStore.getState().updatePasiRegion('head', { erythema: 1 });
    const record = await useAppStore.getState().saveDraftAssessment();

    expect(record).not.toBeNull();
    expect(record!.patientId).toBe(patient.id);
    expect(record!.evaluatedScales).toEqual(['pasi']);
    expect(record!.engineVersion).toBe('1.0.0');
    expect(record!.appVersion).toBeTruthy();
    expect(await db.assessments.get(record!.id)).toBeDefined();
  });
});

describe('resetScale', () => {
  it('asks for confirmation before clearing an evaluated scale', async () => {
    await useAppStore.getState().upsertPatient({
      fullName: 'Paciente Reset',
      recordId: '',
      age: null,
      sex: 'F',
      treatment: '',
    });
    useAppStore.getState().updatePasiRegion('head', { erythema: 1 });

    useAppStore.getState().resetScale('pasi');
    expect(useAppStore.getState().pendingScaleReset).toBe('pasi');
    expect(useAppStore.getState().draft.evaluatedScales).toContain('pasi');

    useAppStore.getState().confirmScaleReset();
    expect(useAppStore.getState().pendingScaleReset).toBeNull();
    expect(useAppStore.getState().draft.evaluatedScales).not.toContain('pasi');
  });
});

describe('deletePatient', () => {
  it('removes the patient and their assessments', async () => {
    const patient = await useAppStore.getState().upsertPatient({
      fullName: 'Paciente Borrar',
      recordId: '',
      age: null,
      sex: 'F',
      treatment: '',
    });
    useAppStore.getState().updatePasiRegion('head', { erythema: 1 });
    await useAppStore.getState().saveDraftAssessment();

    await useAppStore.getState().deletePatient(patient.id);

    expect(await db.patients.get(patient.id)).toBeUndefined();
    expect(await db.assessments.where('patientId').equals(patient.id).count()).toBe(0);
  });
});
