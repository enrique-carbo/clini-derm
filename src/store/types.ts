import type { StateCreator } from 'zustand';
import type { BackupImportMode, CliniDermBackupPayload } from '../db/backup';
import type {
  AaPredictiveMarkerKey,
  AascModifierKey,
  AbcdColorKey,
  AbcdStolzData,
  AbcdStructureKey,
  AcneIgaValue,
  AssessmentDraft,
  BsaRegionKey,
  ChaosClueKey,
  ClinicalAssessment,
  DlqiAnswerValue,
  DlqiData,
  EasiAgeGroup,
  EasiRegionKey,
  EasiRegionScore,
  FingerId,
  GagsGradeValue,
  GagsRegionKey,
  HsIgaValue,
  HurleyStageValue,
  Ihs4Data,
  MenziesPositiveKey,
  NapsiData,
  PasiRegionKey,
  PasiRegionScore,
  PathologyId,
  PatientRecord,
  PgaValue,
  PoemAnswerValue,
  PoemData,
  SaltZoneKey,
  ScaleId,
  ScoradExtentRegionKey,
  ScoradIntensityKey,
  SevenPointCriterionKey,
  ThreePointCriterionKey,
  Uas7Data,
  UasDayKey,
  UasDayScore,
  UctAnswerValue,
  UctKey,
  VasiRegionKey,
  VasiRegionScore,
  VesAreaKey,
  VesGradeValue,
} from '../features/scales/types';
import type { SupportedLanguage } from '../lib/i18n';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppView = 'workspace' | 'history' | 'pathology';

export interface ClinicianProfile {
  fullName: string;
  license: string;
  center: string;
}

export interface SettingsSlice {
  theme: ThemeMode;
  language: SupportedLanguage;
  activePathology: PathologyId;
  clinicianProfile: ClinicianProfile;
  setTheme: (theme: ThemeMode) => void;
  setLanguage: (language: SupportedLanguage) => void;
  setActivePathology: (pathology: PathologyId) => void;
  setClinicianProfile: (profile: ClinicianProfile) => void;
  clearClinicianProfile: () => void;
}

export interface UiSlice {
  activeView: AppView;
  activeScale: ScaleId;
  isPatientModalOpen: boolean;
  editingPatientId: string | null;
  isReportModalOpen: boolean;
  reportAssessmentId: string | null;
  isBackupModalOpen: boolean;
  isClinicianProfileModalOpen: boolean;
  isMobileSettingsOpen: boolean;
  toastKey: string | null;
  setActiveView: (view: AppView) => void;
  setActiveScale: (scale: ScaleId) => void;
  openPatientModal: (patientId?: string | null) => void;
  closePatientModal: () => void;
  openReportModal: (assessmentId?: string | null) => void;
  closeReportModal: () => void;
  openBackupModal: () => void;
  closeBackupModal: () => void;
  openClinicianProfileModal: () => void;
  closeClinicianProfileModal: () => void;
  openMobileSettings: () => void;
  closeMobileSettings: () => void;
  showToast: (key: string | null) => void;
}

export interface ClinicalSlice {
  isHydrated: boolean;
  patients: PatientRecord[];
  assessments: ClinicalAssessment[];
  selectedPatientId: string;
  draft: AssessmentDraft;
  hydrateFromDb: () => Promise<void>;
  selectPatient: (patientId: string) => void;
  upsertPatient: (
    input: Omit<PatientRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<PatientRecord>;
  deletePatient: (patientId: string) => Promise<void>;
  updateDraftMeta: (fields: Partial<Pick<AssessmentDraft, 'visitDate' | 'notes' | 'patientId' | 'pathology' | 'lesionLabel' | 'lesionLocation' | 'lesionId' | 'lesionNumber'>>) => void;
  updatePasiRegion: (region: PasiRegionKey, patch: Partial<PasiRegionScore>) => void;
  updateBsaRegion: (region: BsaRegionKey, value: number) => void;
  setPgaValue: (value: PgaValue) => void;
  updateDlqiItem: (question: keyof DlqiData, value: DlqiAnswerValue) => void;
  setNapsiMode: (mode: NapsiData['mode']) => void;
  setNapsiTargetFinger: (finger: FingerId) => void;
  toggleNapsiQuadrant: (
    finger: FingerId,
    layer: 'matrix' | 'bed',
    quadrantIndex: 0 | 1 | 2 | 3
  ) => void;
  setAbcdAsymmetry: (value: AbcdStolzData['asymmetry']) => void;
  setAbcdBorder: (value: AbcdStolzData['border']) => void;
  toggleAbcdColor: (color: AbcdColorKey) => void;
  toggleAbcdStructure: (structure: AbcdStructureKey) => void;
  toggleSevenPointCriterion: (criterion: SevenPointCriterionKey) => void;
  toggleMenziesNegative: (field: 'symmetryOfPattern' | 'singleColor') => void;
  toggleMenziesPositive: (feature: MenziesPositiveKey) => void;
  toggleThreePointCriterion: (criterion: ThreePointCriterionKey) => void;
  toggleChaosCluesChaos: () => void;
  toggleChaosClueItem: (clue: ChaosClueKey) => void;
  updateSaltZone: (zone: SaltZoneKey, value: number) => void;
  toggleAascModifier: (modifier: AascModifierKey) => void;
  markAascEvaluated: () => void;
  toggleAaPredictiveMarker: (marker: AaPredictiveMarkerKey) => void;
  setEasiAgeGroup: (ageGroup: EasiAgeGroup) => void;
  updateEasiRegion: (region: EasiRegionKey, patch: Partial<EasiRegionScore>) => void;
  updateScoradExtent: (region: ScoradExtentRegionKey, value: number) => void;
  updateScoradIntensity: (sign: ScoradIntensityKey, value: 0 | 1 | 2 | 3) => void;
  updateScoradSymptom: (field: 'pruritus' | 'sleepLoss', value: number) => void;
  updatePoemItem: (item: keyof PoemData, value: PoemAnswerValue) => void;
  setEvaPruritusValue: (value: number | null) => void;
  updateIhs4Field: (field: keyof Ihs4Data, value: number) => void;
  setHurleyStage: (stage: HurleyStageValue) => void;
  setHsIgaValue: (value: HsIgaValue) => void;
  setEvaPainValue: (value: number | null) => void;
  updateUas7Day: (day: UasDayKey, patch: Partial<UasDayScore>) => void;
  applyUas7Day1ToWeek: () => void;
  updateUctItem: (item: UctKey, value: UctAnswerValue) => void;
  updateGagsRegion: (region: GagsRegionKey, grade: GagsGradeValue) => void;
  setAcneIgaValue: (value: AcneIgaValue) => void;
  updateVasiRegion: (region: VasiRegionKey, patch: Partial<VasiRegionScore>) => void;
  updateVesArea: (area: VesAreaKey, grade: VesGradeValue) => void;
  resetScale: (scale: ScaleId) => void;
  applyScaleReset: (scale: ScaleId) => void;
  pendingScaleReset: ScaleId | null;
  confirmScaleReset: () => void;
  cancelScaleReset: () => void;
  resetAllScales: () => void;
  loadAssessmentIntoDraft: (assessmentId: string) => void;
  startNewAssessment: () => void;
  saveDraftAssessment: () => Promise<ClinicalAssessment | null>;
  deleteAssessment: (assessmentId: string) => Promise<void>;
  importBackup: (payload: CliniDermBackupPayload, mode: BackupImportMode) => Promise<void>;
}

export interface ConnectivitySlice {
  isOnline: boolean;
  setOnline: (online: boolean) => void;
}

export type AppStoreState = SettingsSlice & UiSlice & ClinicalSlice & ConnectivitySlice;

export type AppSliceCreator<T> = StateCreator<
  AppStoreState,
  [['zustand/devtools', never], ['zustand/persist', unknown]],
  [],
  T
>;
