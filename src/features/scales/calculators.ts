import type {
  AaPredictiveData,
  AascData,
  AbcdStolzData,
  AssessmentDraft,
  BsaData,
  BsaRegionKey,
  ChaosCluesData,
  DlqiData,
  EasiAgeGroup,
  EasiData,
  EasiRegionKey,
  FingerId,
  GagsData,
  GagsRegionKey,
  Ihs4Data,
  MenziesData,
  NapsiData,
  PasiData,
  PasiRegionKey,
  PoemData,
  SaltData,
  SaltZoneKey,
  ScaleId,
  ScaleScoresSummary,
  ScoradData,
  ScoradExtentRegionKey,
  ScoradIntensityKey,
  SevenPointCriterionKey,
  SevenPointData,
  ThreePointData,
  Uas7Data,
  UasDayKey,
  UctData,
  VasiData,
  VasiDepigmentationValue,
  VasiRegionKey,
  VesAreaKey,
  VesData,
  VesGradeValue,
} from './types';

export const PASI_WEIGHTS: Record<PasiRegionKey, number> = {
  head: 0.1,
  upper: 0.2,
  trunk: 0.3,
  lower: 0.4,
};

export const BSA_REGION_MAX: Record<BsaRegionKey, number> = {
  headNeck: 9,
  anteriorTrunk: 18,
  posteriorTrunk: 18,
  upperLimbs: 18,
  lowerLimbs: 36,
  genitalia: 1,
};

export const FINGER_ORDER: FingerId[] = [
  'L5',
  'L4',
  'L3',
  'L2',
  'L1',
  'R1',
  'R2',
  'R3',
  'R4',
  'R5',
];

export const SEVEN_POINT_WEIGHTS: Record<SevenPointCriterionKey, 2 | 1> = {
  atypicalNetwork: 2,
  blueWhiteVeil: 2,
  atypicalVascular: 2,
  irregularStreaks: 1,
  irregularPigmentation: 1,
  irregularDotsGlobules: 1,
  regressionStructures: 1,
};

export const SALT_WEIGHTS: Record<SaltZoneKey, number> = {
  vertex: 0.4,
  occipital: 0.24,
  rightTemporal: 0.18,
  leftTemporal: 0.18,
};

export const EASI_WEIGHTS: Record<EasiAgeGroup, Record<EasiRegionKey, number>> = {
  adult: {
    head: 0.1,
    upper: 0.2,
    trunk: 0.3,
    lower: 0.4,
  },
  child_under_8: {
    head: 0.2,
    upper: 0.2,
    trunk: 0.3,
    lower: 0.3,
  },
};

export const SCORAD_EXTENT_MAX: Record<ScoradExtentRegionKey, number> = {
  headNeck: 9,
  anteriorTrunk: 18,
  posteriorTrunk: 18,
  rightUpperLimb: 9,
  leftUpperLimb: 9,
  rightLowerLimb: 18,
  leftLowerLimb: 18,
  genitalia: 1,
};

export const UAS7_DAY_ORDER: UasDayKey[] = [
  'd1',
  'd2',
  'd3',
  'd4',
  'd5',
  'd6',
  'd7',
];

export const GAGS_REGION_ORDER: GagsRegionKey[] = [
  'forehead',
  'rightCheek',
  'leftCheek',
  'nose',
  'chin',
  'chestUpperBack',
];

export const GAGS_FACTORS: Record<GagsRegionKey, number> = {
  forehead: 2,
  rightCheek: 2,
  leftCheek: 2,
  nose: 1,
  chin: 1,
  chestUpperBack: 3,
};

export const VASI_REGION_ORDER: VasiRegionKey[] = [
  'headNeck',
  'hands',
  'upperExtremities',
  'trunk',
  'lowerExtremities',
  'feet',
];

export const VASI_REGION_MAX_HANDS: Record<VasiRegionKey, number> = {
  headNeck: 9,
  hands: 4,
  upperExtremities: 14,
  trunk: 33,
  lowerExtremities: 36,
  feet: 4,
};

export const VASI_DEPIGMENTATION_STEPS: VasiDepigmentationValue[] = [
  0, 10, 25, 50, 75, 90, 100,
];

export const VES_AREA_WEIGHTS: Record<VesAreaKey, number> = {
  face: 5.5,
  neck: 3.5,
  chest: 9.0,
  abdomen: 9.0,
  upperBack: 9.0,
  lowerBack: 9.0,
  genital: 1.0,
  rightUpperArm: 4.0,
  leftUpperArm: 4.0,
  rightForearm: 3.0,
  leftForearm: 3.0,
  rightHand: 2.0,
  leftHand: 2.0,
  rightThigh: 9.5,
  leftThigh: 9.5,
  rightLowerLeg: 6.5,
  leftLowerLeg: 6.5,
  rightFoot: 2.0,
  leftFoot: 2.0,
};

export const VES_GRADE_FACTORS: Record<VesGradeValue, number> = {
  0: 0,
  1: 0.025,
  2: 0.15,
  3: 0.375,
  4: 0.625,
  5: 0.875,
};

export const VES_AREA_GROUPS: Array<{
  groupKey: 'headGenital' | 'trunk' | 'upperLimbs' | 'lowerLimbs';
  areas: VesAreaKey[];
}> = [
  { groupKey: 'headGenital', areas: ['face', 'neck', 'genital'] },
  { groupKey: 'trunk', areas: ['chest', 'abdomen', 'upperBack', 'lowerBack'] },
  {
    groupKey: 'upperLimbs',
    areas: [
      'rightUpperArm',
      'leftUpperArm',
      'rightForearm',
      'leftForearm',
      'rightHand',
      'leftHand',
    ],
  },
  {
    groupKey: 'lowerLimbs',
    areas: [
      'rightThigh',
      'leftThigh',
      'rightLowerLeg',
      'leftLowerLeg',
      'rightFoot',
      'leftFoot',
    ],
  },
];

export function createEmptyPasiData(): PasiData {
  return {
    head: { erythema: 0, induration: 0, desquamation: 0, area: 0 },
    upper: { erythema: 0, induration: 0, desquamation: 0, area: 0 },
    trunk: { erythema: 0, induration: 0, desquamation: 0, area: 0 },
    lower: { erythema: 0, induration: 0, desquamation: 0, area: 0 },
  };
}

export function createEmptyBsaData(): BsaData {
  return {
    headNeck: 0,
    anteriorTrunk: 0,
    posteriorTrunk: 0,
    upperLimbs: 0,
    lowerLimbs: 0,
    genitalia: 0,
  };
}

export function createEmptyDlqiData(): DlqiData {
  return {
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
    q5: 0,
    q6: 0,
    q7: 0,
    q8: 0,
    q9: 0,
    q10: 0,
  };
}

export function createEmptyNapsiData(): NapsiData {
  const nails = {} as NapsiData['nails'];
  for (const finger of FINGER_ORDER) {
    nails[finger] = {
      matrix: [false, false, false, false],
      bed: [false, false, false, false],
    };
  }
  return {
    mode: 'total',
    targetFinger: 'R1',
    nails,
  };
}

export function createEmptyAbcdStolzData(): AbcdStolzData {
  return {
    asymmetry: 0,
    border: 0,
    colors: {
      white: false,
      red: false,
      lightBrown: false,
      darkBrown: false,
      blueGray: false,
      black: false,
    },
    structures: {
      network: false,
      structureless: false,
      streaks: false,
      dots: false,
      globules: false,
    },
  };
}

export function createEmptySevenPointData(): SevenPointData {
  return {
    atypicalNetwork: false,
    blueWhiteVeil: false,
    atypicalVascular: false,
    irregularStreaks: false,
    irregularPigmentation: false,
    irregularDotsGlobules: false,
    regressionStructures: false,
  };
}

export function createEmptyMenziesData(): MenziesData {
  return {
    symmetryOfPattern: false,
    singleColor: false,
    positiveFeatures: {
      blueWhiteVeil: false,
      multipleBrownDots: false,
      pseudopods: false,
      radialStreaming: false,
      scarLikeDepigmentation: false,
      peripheralBlackDots: false,
      multipleColors: false,
      multipleBlueGrayDots: false,
      broadenedNetwork: false,
    },
  };
}

export function createEmptyThreePointData(): ThreePointData {
  return {
    asymmetry: false,
    atypicalNetwork: false,
    blueWhiteStructures: false,
  };
}

export function createEmptyChaosCluesData(): ChaosCluesData {
  return {
    chaos: false,
    clues: {
      eccentricStructureless: false,
      thickLines: false,
      peripheralBlackDots: false,
      radialLines: false,
      whiteLines: false,
      polymorphousVessels: false,
      parallelOrGrayBlue: false,
      angulatedLines: false,
    },
  };
}

export function createEmptySaltData(): SaltData {
  return {
    vertex: 0,
    occipital: 0,
    rightTemporal: 0,
    leftTemporal: 0,
  };
}

export function createEmptyAascData(): AascData {
  return {
    eyebrowsEyelashes: false,
    positivePullTest: false,
    noResponse6Months: false,
    psychosocialImpact: false,
  };
}

export function createEmptyAaPredictiveData(): AaPredictiveData {
  return {
    blackDots: false,
    brokenHairs: false,
    exclamationMarkHairs: false,
    uprightRegrowingHairs: false,
    pigtailHairs: false,
  };
}

export function createEmptyEasiData(): EasiData {
  return {
    ageGroup: 'adult',
    regions: {
      head: {
        erythema: 0,
        induration: 0,
        excoriation: 0,
        lichenification: 0,
        area: 0,
      },
      upper: {
        erythema: 0,
        induration: 0,
        excoriation: 0,
        lichenification: 0,
        area: 0,
      },
      trunk: {
        erythema: 0,
        induration: 0,
        excoriation: 0,
        lichenification: 0,
        area: 0,
      },
      lower: {
        erythema: 0,
        induration: 0,
        excoriation: 0,
        lichenification: 0,
        area: 0,
      },
    },
  };
}

export function createEmptyScoradData(): ScoradData {
  return {
    extent: {
      headNeck: 0,
      anteriorTrunk: 0,
      posteriorTrunk: 0,
      rightUpperLimb: 0,
      leftUpperLimb: 0,
      rightLowerLimb: 0,
      leftLowerLimb: 0,
      genitalia: 0,
    },
    intensity: {
      erythema: 0,
      edema: 0,
      oozing: 0,
      excoriation: 0,
      lichenification: 0,
      dryness: 0,
    },
    pruritus: 0,
    sleepLoss: 0,
  };
}

export function createEmptyIhs4Data(): Ihs4Data {
  return {
    nodules: 0,
    abscesses: 0,
    drainingTunnels: 0,
  };
}

export function createEmptyPoemData(): PoemData {
  return {
    itch: 0,
    sleep: 0,
    bleeding: 0,
    weeping: 0,
    cracking: 0,
    flaking: 0,
    dryness: 0,
  };
}

export function createEmptyUas7Data(): Uas7Data {
  return {
    d1: { wheals: 0, itch: 0 },
    d2: { wheals: 0, itch: 0 },
    d3: { wheals: 0, itch: 0 },
    d4: { wheals: 0, itch: 0 },
    d5: { wheals: 0, itch: 0 },
    d6: { wheals: 0, itch: 0 },
    d7: { wheals: 0, itch: 0 },
  };
}

export function createEmptyUctData(): UctData {
  return {
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
  };
}

export function calculatePasiRegionSubtotal(
  region: PasiRegionKey,
  data: PasiData
): number {
  const r = data[region];
  const raw = PASI_WEIGHTS[region] * (r.erythema + r.induration + r.desquamation) * r.area;
  return Math.round(raw * 10) / 10;
}

export function calculatePasiScore(data: PasiData): number {
  const total = (Object.keys(PASI_WEIGHTS) as PasiRegionKey[]).reduce((acc, region) => {
    const r = data[region];
    return acc + PASI_WEIGHTS[region] * (r.erythema + r.induration + r.desquamation) * r.area;
  }, 0);
  return Math.round(total * 10) / 10;
}

export function calculateBsaScore(data: BsaData): number {
  const total = (Object.keys(BSA_REGION_MAX) as BsaRegionKey[]).reduce((acc, region) => {
    const val = Math.min(Math.max(0, data[region]), BSA_REGION_MAX[region]);
    return acc + val;
  }, 0);
  return Math.round(total * 10) / 10;
}

export function calculateDlqiScore(data: DlqiData): number {
  return Object.values(data).reduce<number>((sum, val) => sum + val, 0);
}

export function calculateSingleNailScore(
  matrix: [boolean, boolean, boolean, boolean],
  bed: [boolean, boolean, boolean, boolean]
): { matrixScore: number; bedScore: number; total: number } {
  const matrixScore = matrix.filter(Boolean).length;
  const bedScore = bed.filter(Boolean).length;
  return { matrixScore, bedScore, total: matrixScore + bedScore };
}

export function calculateNapsiScore(data: NapsiData): number {
  if (data.mode === 'target') {
    const nail = data.nails[data.targetFinger];
    return calculateSingleNailScore(nail.matrix, nail.bed).total;
  }
  return FINGER_ORDER.reduce((acc, finger) => {
    const nail = data.nails[finger];
    return acc + calculateSingleNailScore(nail.matrix, nail.bed).total;
  }, 0);
}

export function calculateAbcdStolzScore(data: AbcdStolzData): number {
  const colorCount = Object.values(data.colors).filter(Boolean).length;
  const structureCount = Object.values(data.structures).filter(Boolean).length;
  const tds =
    data.asymmetry * 1.3 +
    data.border * 0.1 +
    colorCount * 0.5 +
    structureCount * 0.5;
  return Math.round(tds * 100) / 100;
}

export function calculateSevenPointScore(data: SevenPointData): number {
  return (Object.keys(SEVEN_POINT_WEIGHTS) as SevenPointCriterionKey[]).reduce(
    (sum, key) => sum + (data[key] ? SEVEN_POINT_WEIGHTS[key] : 0),
    0
  );
}

export function evaluateMenziesResult(data: MenziesData): {
  positiveCount: number;
  excludedByBenignRule: boolean;
  isSuspicious: boolean;
} {
  const positiveCount = Object.values(data.positiveFeatures).filter(Boolean).length;
  const excludedByBenignRule = data.symmetryOfPattern || data.singleColor;
  const isSuspicious = !excludedByBenignRule && positiveCount >= 1;
  return { positiveCount, excludedByBenignRule, isSuspicious };
}

export function calculateThreePointScore(data: ThreePointData): number {
  return Object.values(data).filter(Boolean).length;
}

export function evaluateChaosCluesResult(data: ChaosCluesData): {
  clueCount: number;
  isSuspicious: boolean;
} {
  const clueCount = Object.values(data.clues).filter(Boolean).length;
  return {
    clueCount,
    isSuspicious: data.chaos && clueCount >= 1,
  };
}

export function calculateSaltScore(data: SaltData): number {
  const total = (Object.keys(SALT_WEIGHTS) as SaltZoneKey[]).reduce((acc, zone) => {
    const pct = Math.min(100, Math.max(0, data[zone]));
    return acc + pct * SALT_WEIGHTS[zone];
  }, 0);
  return Math.round(total * 10) / 10;
}

export function evaluateAascResult(
  saltData: SaltData,
  aascData: AascData
): {
  saltScore: number;
  baseLevel: 0 | 1 | 2;
  modifierCount: number;
  finalLevel: 0 | 1 | 2;
  upgraded: boolean;
} {
  const saltScore = calculateSaltScore(saltData);
  const baseLevel: 0 | 1 | 2 = saltScore <= 20 ? 0 : saltScore < 50 ? 1 : 2;
  const modifierCount = Object.values(aascData).filter(Boolean).length;
  const finalLevel: 0 | 1 | 2 =
    modifierCount >= 1 && baseLevel < 2 ? ((baseLevel + 1) as 0 | 1 | 2) : baseLevel;

  return {
    saltScore,
    baseLevel,
    modifierCount,
    finalLevel,
    upgraded: finalLevel > baseLevel,
  };
}

export function calculateAaPredictiveScore(data: AaPredictiveData): number {
  const negative =
    (data.blackDots ? 1 : 0) +
    (data.brokenHairs ? 1 : 0) +
    (data.exclamationMarkHairs ? 1 : 0);
  const positive =
    (data.uprightRegrowingHairs ? 1 : 0) + (data.pigtailHairs ? 1 : 0);
  return positive - negative;
}

export function calculateEasiRegionSubtotal(
  region: EasiRegionKey,
  data: EasiData
): number {
  const r = data.regions[region];
  const weight = EASI_WEIGHTS[data.ageGroup][region];
  const sum = r.erythema + r.induration + r.excoriation + r.lichenification;
  return Math.round(weight * sum * r.area * 10) / 10;
}

export function calculateEasiScore(data: EasiData): number {
  const weights = EASI_WEIGHTS[data.ageGroup];
  const total = (Object.keys(weights) as EasiRegionKey[]).reduce((acc, region) => {
    const r = data.regions[region];
    const sum = r.erythema + r.induration + r.excoriation + r.lichenification;
    return acc + weights[region] * sum * r.area;
  }, 0);
  return Math.round(total * 10) / 10;
}

export function evaluateScoradBreakdown(data: ScoradData): {
  extentA: number;
  intensityB: number;
  subjectiveC: number;
  objectiveScore: number;
  totalScore: number;
} {
  const extentA =
    Math.round(
      (Object.keys(SCORAD_EXTENT_MAX) as ScoradExtentRegionKey[]).reduce(
        (acc, key) =>
          acc + Math.min(SCORAD_EXTENT_MAX[key], Math.max(0, data.extent[key])),
        0
      ) * 10
    ) / 10;

  const intensityB = (Object.keys(data.intensity) as ScoradIntensityKey[]).reduce(
    (acc, key) => acc + data.intensity[key],
    0
  );

  const pruritus = Math.min(10, Math.max(0, data.pruritus));
  const sleepLoss = Math.min(10, Math.max(0, data.sleepLoss));
  const subjectiveC = Math.round((pruritus + sleepLoss) * 10) / 10;

  const objectiveRaw = extentA / 5 + (7 * intensityB) / 2;
  const objectiveScore = Math.round(objectiveRaw * 10) / 10;
  const totalScore = Math.round((objectiveRaw + subjectiveC) * 10) / 10;

  return {
    extentA,
    intensityB,
    subjectiveC,
    objectiveScore,
    totalScore,
  };
}

export function calculateScoradScore(data: ScoradData): number {
  return evaluateScoradBreakdown(data).totalScore;
}

export function calculateIhs4Score(data: Ihs4Data): number {
  return (
    Math.max(0, data.nodules) * 1 +
    Math.max(0, data.abscesses) * 2 +
    Math.max(0, data.drainingTunnels) * 4
  );
}

export function calculatePoemScore(data: PoemData): number {
  return Object.values(data).reduce<number>((sum, val) => sum + val, 0);
}

export function evaluateUas7Breakdown(data: Uas7Data): {
  whealsTotal: number;
  itchTotal: number;
  totalScore: number;
} {
  let whealsTotal = 0;
  let itchTotal = 0;
  for (const day of UAS7_DAY_ORDER) {
    whealsTotal += data[day].wheals;
    itchTotal += data[day].itch;
  }
  return {
    whealsTotal,
    itchTotal,
    totalScore: whealsTotal + itchTotal,
  };
}

export function calculateUas7Score(data: Uas7Data): number {
  return evaluateUas7Breakdown(data).totalScore;
}

export function calculateUctScore(data: UctData): number {
  return Object.values(data).reduce<number>((sum, val) => sum + val, 0);
}

export function getSeverityLevel(
  scale: ScaleId,
  score: number | null,
  draft?: AssessmentDraft
): { key: string; tone: 'clear' | 'mild' | 'moderate' | 'severe' } {
  if (score === null) {
    return { key: 'none', tone: 'clear' };
  }

  switch (scale) {
    case 'pasi':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score < 10) return { key: 'mild', tone: 'mild' };
      if (score < 20) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'bsa':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score < 3) return { key: 'mild', tone: 'mild' };
      if (score <= 10) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'pga':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score === 1) return { key: 'minimal', tone: 'clear' };
      if (score === 2) return { key: 'mild', tone: 'mild' };
      if (score === 3) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'dlqi':
      if (score <= 1) return { key: 'none', tone: 'clear' };
      if (score <= 5) return { key: 'small', tone: 'mild' };
      if (score <= 10) return { key: 'moderate', tone: 'moderate' };
      if (score <= 20) return { key: 'veryLarge', tone: 'severe' };
      return { key: 'extremelyLarge', tone: 'severe' };

    case 'napsi':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score <= 15) return { key: 'mild', tone: 'mild' };
      if (score <= 40) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'abcd_stolz':
      if (score < 4.75) return { key: 'benign', tone: 'clear' };
      if (score <= 5.45) return { key: 'suspiciousFollowUp', tone: 'moderate' };
      return { key: 'highSuspicion', tone: 'severe' };

    case 'seven_point':
      if (score < 3) return { key: 'lowRisk', tone: 'clear' };
      return { key: 'suspicious', tone: 'severe' };

    case 'menzies': {
      if (draft?.menzies) {
        const res = evaluateMenziesResult(draft.menzies);
        if (res.isSuspicious) return { key: 'positiveScreen', tone: 'severe' };
        return { key: 'negativeScreen', tone: 'clear' };
      }
      return score >= 1
        ? { key: 'positiveScreen', tone: 'severe' }
        : { key: 'negativeScreen', tone: 'clear' };
    }

    case 'three_point':
      if (score < 2) return { key: 'benign', tone: 'clear' };
      return { key: 'suspicious', tone: 'severe' };

    case 'chaos_clues': {
      if (draft?.chaos_clues) {
        const res = evaluateChaosCluesResult(draft.chaos_clues);
        if (res.isSuspicious) return { key: 'positiveScreen', tone: 'severe' };
        if (draft.chaos_clues.chaos) return { key: 'suspiciousFollowUp', tone: 'moderate' };
        return { key: 'benign', tone: 'clear' };
      }
      return score >= 1
        ? { key: 'positiveScreen', tone: 'severe' }
        : { key: 'benign', tone: 'clear' };
    }

    case 'salt':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score <= 20) return { key: 'mild', tone: 'mild' };
      if (score < 50) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'aasc':
      if (score === 0) return { key: 'mild', tone: 'mild' };
      if (score === 1) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'aa_predictive':
      if (score >= 1) return { key: 'highRegrowth', tone: 'clear' };
      if (score === 0) return { key: 'transitional', tone: 'moderate' };
      if (score === -1) return { key: 'mildActivity', tone: 'moderate' };
      return { key: 'acuteActivity', tone: 'severe' };

    case 'easi':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score <= 1) return { key: 'minimal', tone: 'clear' };
      if (score <= 7) return { key: 'mild', tone: 'mild' };
      if (score <= 21) return { key: 'moderate', tone: 'moderate' };
      if (score <= 50) return { key: 'severe', tone: 'severe' };
      return { key: 'verySevere', tone: 'severe' };

    case 'scorad':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score < 25) return { key: 'mild', tone: 'mild' };
      if (score <= 50) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'poem':
      if (score <= 2) return { key: 'clear', tone: 'clear' };
      if (score <= 7) return { key: 'mild', tone: 'mild' };
      if (score <= 16) return { key: 'moderate', tone: 'moderate' };
      if (score <= 24) return { key: 'severe', tone: 'severe' };
      return { key: 'verySevere', tone: 'severe' };

    case 'eva_pruritus':
      if (score === 0) return { key: 'noPruritus', tone: 'clear' };
      if (score < 4) return { key: 'mildPruritus', tone: 'mild' };
      if (score < 7) return { key: 'moderatePruritus', tone: 'moderate' };
      return { key: 'severePruritus', tone: 'severe' };

    case 'ihs4':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score <= 3) return { key: 'mild', tone: 'mild' };
      if (score <= 10) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'hurley':
      if (score === 1) return { key: 'hurley1', tone: 'mild' };
      if (score === 2) return { key: 'hurley2', tone: 'moderate' };
      return { key: 'hurley3', tone: 'severe' };

    case 'hs_iga':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score === 1) return { key: 'minimal', tone: 'clear' };
      if (score === 2) return { key: 'mild', tone: 'mild' };
      if (score === 3) return { key: 'moderate', tone: 'moderate' };
      if (score === 4) return { key: 'severe', tone: 'severe' };
      return { key: 'verySevere', tone: 'severe' };

    case 'eva_pain':
      if (score === 0) return { key: 'noPain', tone: 'clear' };
      if (score <= 3) return { key: 'mildPain', tone: 'mild' };
      if (score <= 6) return { key: 'moderatePain', tone: 'moderate' };
      return { key: 'severePain', tone: 'severe' };

    case 'uas7':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score <= 6) return { key: 'wellControlledUas', tone: 'clear' };
      if (score <= 15) return { key: 'mild', tone: 'mild' };
      if (score <= 27) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'uct':
      if (score === 16) return { key: 'completeControl', tone: 'clear' };
      if (score >= 12) return { key: 'wellControlled', tone: 'clear' };
      return { key: 'poorlyControlled', tone: 'severe' };

    case 'gags':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score <= 18) return { key: 'mild', tone: 'mild' };
      if (score <= 30) return { key: 'moderate', tone: 'moderate' };
      if (score <= 38) return { key: 'severe', tone: 'severe' };
      return { key: 'verySevere', tone: 'severe' };

    case 'acne_iga':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score === 1) return { key: 'minimal', tone: 'clear' };
      if (score === 2) return { key: 'mild', tone: 'mild' };
      if (score === 3) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };

    case 'vasi':
    case 'ves':
      if (score === 0) return { key: 'clear', tone: 'clear' };
      if (score < 5) return { key: 'mild', tone: 'mild' };
      if (score < 25) return { key: 'moderate', tone: 'moderate' };
      return { key: 'severe', tone: 'severe' };
  }
}

export function createEmptyGagsData(): GagsData {
  return {
    forehead: 0,
    rightCheek: 0,
    leftCheek: 0,
    nose: 0,
    chin: 0,
    chestUpperBack: 0,
  };
}

export function calculateGagsRegionSubtotal(
  region: GagsRegionKey,
  data: GagsData
): number {
  return GAGS_FACTORS[region] * data[region];
}

export function calculateGagsScore(data: GagsData): number {
  return GAGS_REGION_ORDER.reduce(
    (sum, region) => sum + calculateGagsRegionSubtotal(region, data),
    0
  );
}

export function createEmptyVasiData(): VasiData {
  return {
    headNeck: { handUnits: 0, depigmentation: 0 },
    hands: { handUnits: 0, depigmentation: 0 },
    upperExtremities: { handUnits: 0, depigmentation: 0 },
    trunk: { handUnits: 0, depigmentation: 0 },
    lowerExtremities: { handUnits: 0, depigmentation: 0 },
    feet: { handUnits: 0, depigmentation: 0 },
  };
}

export function calculateVasiRegionSubtotal(
  region: VasiRegionKey,
  data: VasiData
): number {
  const entry = data[region];
  const subtotal = entry.handUnits * (entry.depigmentation / 100);
  return Math.round(subtotal * 100) / 100;
}

export function evaluateVasiBreakdown(data: VasiData): {
  totalScore: number;
  facialScore: number;
} {
  let total = 0;
  for (const region of VASI_REGION_ORDER) {
    total += calculateVasiRegionSubtotal(region, data);
  }
  const facialScore = calculateVasiRegionSubtotal('headNeck', data);
  return {
    totalScore: Math.round(total * 100) / 100,
    facialScore,
  };
}

export function calculateVasiScore(data: VasiData): number {
  return evaluateVasiBreakdown(data).totalScore;
}

export function createEmptyVesData(): VesData {
  return {
    face: 0,
    neck: 0,
    chest: 0,
    abdomen: 0,
    upperBack: 0,
    lowerBack: 0,
    genital: 0,
    rightUpperArm: 0,
    leftUpperArm: 0,
    rightForearm: 0,
    leftForearm: 0,
    rightHand: 0,
    leftHand: 0,
    rightThigh: 0,
    leftThigh: 0,
    rightLowerLeg: 0,
    leftLowerLeg: 0,
    rightFoot: 0,
    leftFoot: 0,
  };
}

export function calculateVesScore(data: VesData): number {
  let total = 0;
  for (const area of Object.keys(VES_AREA_WEIGHTS) as VesAreaKey[]) {
    total += VES_AREA_WEIGHTS[area] * VES_GRADE_FACTORS[data[area]];
  }
  return Math.round(total * 10) / 10;
}

export function computeSummaryScores(draft: AssessmentDraft): ScaleScoresSummary {
  const has = (id: ScaleId) => draft.evaluatedScales.includes(id);
  return {
    pasi: has('pasi') ? calculatePasiScore(draft.pasi) : null,
    bsa: has('bsa') ? calculateBsaScore(draft.bsa) : null,
    pga: has('pga') && draft.pga !== null ? draft.pga : null,
    dlqi: has('dlqi') ? calculateDlqiScore(draft.dlqi) : null,
    napsi: has('napsi') ? calculateNapsiScore(draft.napsi) : null,
    abcd_stolz: has('abcd_stolz') ? calculateAbcdStolzScore(draft.abcd_stolz) : null,
    seven_point: has('seven_point') ? calculateSevenPointScore(draft.seven_point) : null,
    menzies: has('menzies')
      ? evaluateMenziesResult(draft.menzies).isSuspicious
        ? evaluateMenziesResult(draft.menzies).positiveCount
        : 0
      : null,
    three_point: has('three_point') ? calculateThreePointScore(draft.three_point) : null,
    chaos_clues: has('chaos_clues')
      ? evaluateChaosCluesResult(draft.chaos_clues).isSuspicious
        ? evaluateChaosCluesResult(draft.chaos_clues).clueCount
        : 0
      : null,
    salt: has('salt') ? calculateSaltScore(draft.salt) : null,
    aasc: has('aasc') ? evaluateAascResult(draft.salt, draft.aasc).finalLevel : null,
    aa_predictive: has('aa_predictive')
      ? calculateAaPredictiveScore(draft.aa_predictive)
      : null,
    easi: has('easi') ? calculateEasiScore(draft.easi) : null,
    scorad: has('scorad') ? calculateScoradScore(draft.scorad) : null,
    poem: has('poem') ? calculatePoemScore(draft.poem) : null,
    eva_pruritus:
      has('eva_pruritus') && draft.eva_pruritus !== null ? draft.eva_pruritus : null,
    ihs4: has('ihs4') ? calculateIhs4Score(draft.ihs4) : null,
    hurley: has('hurley') && draft.hurley !== null ? draft.hurley : null,
    hs_iga: has('hs_iga') && draft.hs_iga !== null ? draft.hs_iga : null,
    eva_pain: has('eva_pain') && draft.eva_pain !== null ? draft.eva_pain : null,
    uas7: has('uas7') ? calculateUas7Score(draft.uas7) : null,
    uct: has('uct') ? calculateUctScore(draft.uct) : null,
    gags: has('gags') ? calculateGagsScore(draft.gags) : null,
    acne_iga: has('acne_iga') && draft.acne_iga !== null ? draft.acne_iga : null,
    vasi: has('vasi') ? calculateVasiScore(draft.vasi) : null,
    ves: has('ves') ? calculateVesScore(draft.ves) : null,
  };
}

export function computeBaselineDeltaPercent(
  current: number | null,
  baseline: number | null
): number | null {
  if (current === null || baseline === null || baseline === 0) return null;
  return Math.round(((current - baseline) / baseline) * 100);
}
