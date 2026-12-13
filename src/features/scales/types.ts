export type PathologyId =
  | 'psoriasis'
  | 'atopic_dermatitis'
  | 'dermoscopy'
  | 'alopecia_areata'
  | 'hidradenitis_suppurativa'
  | 'chronic_urticaria'
  | 'acne'
  | 'vitiligo';

export type ScaleId =
  | 'pasi'
  | 'bsa'
  | 'pga'
  | 'dlqi'
  | 'napsi'
  | 'abcd_stolz'
  | 'seven_point'
  | 'menzies'
  | 'three_point'
  | 'chaos_clues'
  | 'salt'
  | 'aasc'
  | 'aa_predictive'
  | 'easi'
  | 'scorad'
  | 'poem'
  | 'eva_pruritus'
  | 'ihs4'
  | 'hurley'
  | 'hs_iga'
  | 'eva_pain'
  | 'uas7'
  | 'uct'
  | 'gags'
  | 'acne_iga'
  | 'vasi'
  | 'ves';

export type PasiRegionKey = 'head' | 'upper' | 'trunk' | 'lower';

export interface PasiRegionScore {
  erythema: 0 | 1 | 2 | 3 | 4;
  induration: 0 | 1 | 2 | 3 | 4;
  desquamation: 0 | 1 | 2 | 3 | 4;
  area: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export type PasiData = Record<PasiRegionKey, PasiRegionScore>;

export type BsaRegionKey =
  | 'headNeck'
  | 'anteriorTrunk'
  | 'posteriorTrunk'
  | 'upperLimbs'
  | 'lowerLimbs'
  | 'genitalia';

export type BsaData = Record<BsaRegionKey, number>;

export type PgaValue = 0 | 1 | 2 | 3 | 4 | null;

export type DlqiAnswerValue = 0 | 1 | 2 | 3;

export type DlqiData = Record<
  'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'q8' | 'q9' | 'q10',
  DlqiAnswerValue
>;

export type FingerId =
  | 'L5'
  | 'L4'
  | 'L3'
  | 'L2'
  | 'L1'
  | 'R1'
  | 'R2'
  | 'R3'
  | 'R4'
  | 'R5';

export interface NailQuadrantGrid {
  matrix: [boolean, boolean, boolean, boolean];
  bed: [boolean, boolean, boolean, boolean];
}

export interface NapsiData {
  mode: 'total' | 'target';
  targetFinger: FingerId;
  nails: Record<FingerId, NailQuadrantGrid>;
}

// Dermoscopy — 1. ABCD de Stolz (TDS)
export type AbcdColorKey =
  | 'white'
  | 'red'
  | 'lightBrown'
  | 'darkBrown'
  | 'blueGray'
  | 'black';

export type AbcdStructureKey =
  | 'network'
  | 'structureless'
  | 'streaks'
  | 'dots'
  | 'globules';

export interface AbcdStolzData {
  asymmetry: 0 | 1 | 2;
  border: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  colors: Record<AbcdColorKey, boolean>;
  structures: Record<AbcdStructureKey, boolean>;
}

// Dermoscopy — 2. 7-Point Checklist (Argenziano)
export type SevenPointCriterionKey =
  | 'atypicalNetwork'
  | 'blueWhiteVeil'
  | 'atypicalVascular'
  | 'irregularStreaks'
  | 'irregularPigmentation'
  | 'irregularDotsGlobules'
  | 'regressionStructures';

export type SevenPointData = Record<SevenPointCriterionKey, boolean>;

// Dermoscopy — 3. Menzies Method
export type MenziesPositiveKey =
  | 'blueWhiteVeil'
  | 'multipleBrownDots'
  | 'pseudopods'
  | 'radialStreaming'
  | 'scarLikeDepigmentation'
  | 'peripheralBlackDots'
  | 'multipleColors'
  | 'multipleBlueGrayDots'
  | 'broadenedNetwork';

export interface MenziesData {
  symmetryOfPattern: boolean;
  singleColor: boolean;
  positiveFeatures: Record<MenziesPositiveKey, boolean>;
}

// Dermoscopy — 4. 3-Point Checklist (Soyer)
export type ThreePointCriterionKey =
  | 'asymmetry'
  | 'atypicalNetwork'
  | 'blueWhiteStructures';

export type ThreePointData = Record<ThreePointCriterionKey, boolean>;

// Dermoscopy — 5. Chaos & Clues (Rosendahl)
export type ChaosClueKey =
  | 'eccentricStructureless'
  | 'thickLines'
  | 'peripheralBlackDots'
  | 'radialLines'
  | 'whiteLines'
  | 'polymorphousVessels'
  | 'parallelOrGrayBlue'
  | 'angulatedLines';

export interface ChaosCluesData {
  chaos: boolean;
  clues: Record<ChaosClueKey, boolean>;
}

// Alopecia Areata — 1. SALT (Severity of Alopecia Tool)
export type SaltZoneKey =
  | 'vertex'
  | 'occipital'
  | 'rightTemporal'
  | 'leftTemporal';

export type SaltData = Record<SaltZoneKey, number>;

// Alopecia Areata — 2. AASc (Alopecia Areata Scale)
export type AascModifierKey =
  | 'eyebrowsEyelashes'
  | 'positivePullTest'
  | 'noResponse6Months'
  | 'psychosocialImpact';

export type AascData = Record<AascModifierKey, boolean>;

// Alopecia Areata — 3. Predictive Score (Trichoscopy)
export type AaPredictiveNegativeKey =
  | 'blackDots'
  | 'brokenHairs'
  | 'exclamationMarkHairs';

export type AaPredictivePositiveKey =
  | 'uprightRegrowingHairs'
  | 'pigtailHairs';

export type AaPredictiveMarkerKey =
  | AaPredictiveNegativeKey
  | AaPredictivePositiveKey;

export type AaPredictiveData = Record<AaPredictiveMarkerKey, boolean>;

// Atopic Dermatitis — EASI (Eczema Area and Severity Index)
export type EasiAgeGroup = 'adult' | 'child_under_8';
export type EasiRegionKey = 'head' | 'upper' | 'trunk' | 'lower';
export type EasiSignKey =
  | 'erythema'
  | 'induration'
  | 'excoriation'
  | 'lichenification';

export interface EasiRegionScore {
  erythema: 0 | 1 | 2 | 3;
  induration: 0 | 1 | 2 | 3;
  excoriation: 0 | 1 | 2 | 3;
  lichenification: 0 | 1 | 2 | 3;
  area: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export interface EasiData {
  ageGroup: EasiAgeGroup;
  regions: Record<EasiRegionKey, EasiRegionScore>;
}

// Atopic Dermatitis — SCORAD (SCORing Atopic Dermatitis)
export type ScoradExtentRegionKey =
  | 'headNeck'
  | 'anteriorTrunk'
  | 'posteriorTrunk'
  | 'rightUpperLimb'
  | 'leftUpperLimb'
  | 'rightLowerLimb'
  | 'leftLowerLimb'
  | 'genitalia';

export type ScoradIntensityKey =
  | 'erythema'
  | 'edema'
  | 'oozing'
  | 'excoriation'
  | 'lichenification'
  | 'dryness';

export interface ScoradData {
  extent: Record<ScoradExtentRegionKey, number>;
  intensity: Record<ScoradIntensityKey, 0 | 1 | 2 | 3>;
  pruritus: number;
  sleepLoss: number;
}

// Atopic Dermatitis — POEM (Patient-Oriented Eczema Measure)
export type PoemAnswerValue = 0 | 1 | 2 | 3 | 4;

export type PoemKey =
  | 'itch'
  | 'sleep'
  | 'bleeding'
  | 'weeping'
  | 'cracking'
  | 'flaking'
  | 'dryness';

export type PoemData = Record<PoemKey, PoemAnswerValue>;

// Hidradenitis Suppurativa — IHS4, Hurley, HS-IGA / HS-PGA, EVA Pain
export interface Ihs4Data {
  nodules: number;
  abscesses: number;
  drainingTunnels: number;
}

export type HurleyStageValue = 1 | 2 | 3 | null;
export type HsIgaValue = 0 | 1 | 2 | 3 | 4 | 5 | null;

// Chronic Urticaria — UAS7 & UCT
export type UasDayKey = 'd1' | 'd2' | 'd3' | 'd4' | 'd5' | 'd6' | 'd7';
export type UasScoreValue = 0 | 1 | 2 | 3;

export interface UasDayScore {
  wheals: UasScoreValue;
  itch: UasScoreValue;
}

export type Uas7Data = Record<UasDayKey, UasDayScore>;

export type UctAnswerValue = 0 | 1 | 2 | 3 | 4;
export type UctKey = 'q1' | 'q2' | 'q3' | 'q4';
export type UctData = Record<UctKey, UctAnswerValue>;

// Acne — GAGS & Acne IGA
export type GagsRegionKey =
  | 'forehead'
  | 'rightCheek'
  | 'leftCheek'
  | 'nose'
  | 'chin'
  | 'chestUpperBack';

export type GagsGradeValue = 0 | 1 | 2 | 3 | 4;
export type GagsData = Record<GagsRegionKey, GagsGradeValue>;
export type AcneIgaValue = 0 | 1 | 2 | 3 | 4 | null;

// Vitiligo — VASI & VES
export type VasiRegionKey =
  | 'headNeck'
  | 'hands'
  | 'upperExtremities'
  | 'trunk'
  | 'lowerExtremities'
  | 'feet';

export type VasiDepigmentationValue = 0 | 10 | 25 | 50 | 75 | 90 | 100;

export interface VasiRegionScore {
  handUnits: number;
  depigmentation: VasiDepigmentationValue;
}

export type VasiData = Record<VasiRegionKey, VasiRegionScore>;

export type VesAreaKey =
  | 'face'
  | 'neck'
  | 'chest'
  | 'abdomen'
  | 'upperBack'
  | 'lowerBack'
  | 'genital'
  | 'rightUpperArm'
  | 'leftUpperArm'
  | 'rightForearm'
  | 'leftForearm'
  | 'rightHand'
  | 'leftHand'
  | 'rightThigh'
  | 'leftThigh'
  | 'rightLowerLeg'
  | 'leftLowerLeg'
  | 'rightFoot'
  | 'leftFoot';

export type VesGradeValue = 0 | 1 | 2 | 3 | 4 | 5;
export type VesData = Record<VesAreaKey, VesGradeValue>;

export interface ScaleScoresSummary {
  pasi: number | null;
  bsa: number | null;
  pga: number | null;
  dlqi: number | null;
  napsi: number | null;
  abcd_stolz: number | null;
  seven_point: number | null;
  menzies: number | null;
  three_point: number | null;
  chaos_clues: number | null;
  salt: number | null;
  aasc: number | null;
  aa_predictive: number | null;
  easi: number | null;
  scorad: number | null;
  poem: number | null;
  eva_pruritus: number | null;
  ihs4: number | null;
  hurley: number | null;
  hs_iga: number | null;
  eva_pain: number | null;
  uas7: number | null;
  uct: number | null;
  gags: number | null;
  acne_iga: number | null;
  vasi: number | null;
  ves: number | null;
}

export type LesionRegionKey =
  | 'headNeck'
  | 'anteriorTrunk'
  | 'back'
  | 'upperLimb'
  | 'lowerLimb'
  | 'acral';

export interface LesionLocation {
  x: number;
  y: number;
  view: 'anterior' | 'posterior';
  region: LesionRegionKey;
}

export interface AssessmentDraft {
  id?: string;
  patientId: string;
  pathology: PathologyId;
  visitDate: string;
  lesionLabel?: string;
  lesionLocation?: LesionLocation | null;
  /** Stable lesion identity; labels can be renamed without losing history. */
  lesionId?: string;
  lesionNumber?: number;
  notes: string;
  pasi: PasiData;
  bsa: BsaData;
  pga: PgaValue;
  dlqi: DlqiData;
  napsi: NapsiData;
  abcd_stolz: AbcdStolzData;
  seven_point: SevenPointData;
  menzies: MenziesData;
  three_point: ThreePointData;
  chaos_clues: ChaosCluesData;
  salt: SaltData;
  aasc: AascData;
  aa_predictive: AaPredictiveData;
  easi: EasiData;
  scorad: ScoradData;
  poem: PoemData;
  eva_pruritus: number | null;
  ihs4: Ihs4Data;
  hurley: HurleyStageValue;
  hs_iga: HsIgaValue;
  eva_pain: number | null;
  uas7: Uas7Data;
  uct: UctData;
  gags: GagsData;
  acne_iga: AcneIgaValue;
  vasi: VasiData;
  ves: VesData;
  evaluatedScales: ScaleId[];
}

export interface ClinicalAssessment extends AssessmentDraft {
  id: string;
  scores: ScaleScoresSummary;
  createdAt: string;
  updatedAt: string;
  /** Versions used to compute `scores`. Absent in records saved before 0.1.0. */
  engineVersion?: string;
  appVersion?: string;
}

export interface PatientRecord {
  id: string;
  fullName: string;
  recordId: string;
  age: number | null;
  sex: 'F' | 'M' | 'O';
  treatment: string;
  createdAt: string;
  updatedAt: string;
}
