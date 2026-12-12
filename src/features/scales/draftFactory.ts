import {
  createEmptyAaPredictiveData,
  createEmptyAascData,
  createEmptyAbcdStolzData,
  createEmptyBsaData,
  createEmptyChaosCluesData,
  createEmptyDlqiData,
  createEmptyEasiData,
  createEmptyGagsData,
  createEmptyIhs4Data,
  createEmptyMenziesData,
  createEmptyNapsiData,
  createEmptyPasiData,
  createEmptyPoemData,
  createEmptySaltData,
  createEmptyScoradData,
  createEmptySevenPointData,
  createEmptyThreePointData,
  createEmptyUas7Data,
  createEmptyUctData,
  createEmptyVasiData,
  createEmptyVesData,
} from './calculators';
import type { AssessmentDraft, PathologyId } from './types';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialDraft(
  patientId: string,
  pathology: PathologyId
): AssessmentDraft {
  return {
    patientId,
    pathology,
    visitDate: todayIsoDate(),
    lesionLabel: '',
    lesionLocation: null,
    notes: '',
    pasi: createEmptyPasiData(),
    bsa: createEmptyBsaData(),
    pga: null,
    dlqi: createEmptyDlqiData(),
    napsi: createEmptyNapsiData(),
    abcd_stolz: createEmptyAbcdStolzData(),
    seven_point: createEmptySevenPointData(),
    menzies: createEmptyMenziesData(),
    three_point: createEmptyThreePointData(),
    chaos_clues: createEmptyChaosCluesData(),
    salt: createEmptySaltData(),
    aasc: createEmptyAascData(),
    aa_predictive: createEmptyAaPredictiveData(),
    easi: createEmptyEasiData(),
    scorad: createEmptyScoradData(),
    poem: createEmptyPoemData(),
    eva_pruritus: null,
    ihs4: createEmptyIhs4Data(),
    hurley: null,
    hs_iga: null,
    eva_pain: null,
    uas7: createEmptyUas7Data(),
    uct: createEmptyUctData(),
    gags: createEmptyGagsData(),
    acne_iga: null,
    vasi: createEmptyVasiData(),
    ves: createEmptyVesData(),
    evaluatedScales: [],
  };
}
