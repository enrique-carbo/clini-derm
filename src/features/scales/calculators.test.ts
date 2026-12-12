import { describe, expect, it } from 'vitest';
import {
  BSA_REGION_MAX,
  GAGS_FACTORS,
  SALT_WEIGHTS,
  VASI_REGION_MAX_HANDS,
  VES_AREA_WEIGHTS,
  calculateAaPredictiveScore,
  calculateAbcdStolzScore,
  calculateBsaScore,
  calculateDlqiScore,
  calculateEasiRegionSubtotal,
  calculateEasiScore,
  calculateGagsRegionSubtotal,
  calculateGagsScore,
  calculateIhs4Score,
  calculateNapsiScore,
  calculatePasiRegionSubtotal,
  calculatePasiScore,
  calculatePoemScore,
  calculateSaltScore,
  calculateScoradScore,
  calculateSevenPointScore,
  calculateSingleNailScore,
  calculateThreePointScore,
  calculateUas7Score,
  calculateUctScore,
  calculateVasiRegionSubtotal,
  calculateVasiScore,
  calculateVesScore,
  computeBaselineDeltaPercent,
  computeSummaryScores,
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
  evaluateAascResult,
  evaluateChaosCluesResult,
  evaluateMenziesResult,
  evaluateScoradBreakdown,
  evaluateUas7Breakdown,
  evaluateVasiBreakdown,
  getSeverityLevel,
} from './calculators';
import type { AssessmentDraft } from './types';

function createBaseDraft(): AssessmentDraft {
  return {
    patientId: 'p1',
    pathology: 'psoriasis',
    visitDate: '2026-12-12',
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

describe('Anatomical weight invariants', () => {
  it('sums BSA region caps to 100%', () => {
    const total = Object.values(BSA_REGION_MAX).reduce((a, b) => a + b, 0);
    expect(total).toBe(100);
  });

  it('sums SALT zone weights to 1.0', () => {
    const total = Object.values(SALT_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1.0, 5);
  });

  it('sums VASI hand unit caps to 100', () => {
    const total = Object.values(VASI_REGION_MAX_HANDS).reduce((a, b) => a + b, 0);
    expect(total).toBe(100);
  });

  it('sums VES 19 anatomical area weights to 100%', () => {
    const total = Object.values(VES_AREA_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(100.0, 5);
  });

  it('has max GAGS score equal to 44', () => {
    const factorSum = Object.values(GAGS_FACTORS).reduce((a, b) => a + b, 0);
    expect(factorSum * 4).toBe(44);
  });
});

describe('Psoriasis & cross-pathology calculators', () => {
  it('calculates PASI subtotals, total, and max 72.0', () => {
    const pasi = createEmptyPasiData();
    expect(calculatePasiScore(pasi)).toBe(0);

    pasi.head = { erythema: 2, induration: 2, desquamation: 1, area: 3 }; // 0.1 * 5 * 3 = 1.5
    pasi.trunk = { erythema: 3, induration: 2, desquamation: 2, area: 4 }; // 0.3 * 7 * 4 = 8.4
    expect(calculatePasiRegionSubtotal('head', pasi)).toBe(1.5);
    expect(calculatePasiRegionSubtotal('trunk', pasi)).toBe(8.4);
    expect(calculatePasiScore(pasi)).toBe(9.9);
    expect(getSeverityLevel('pasi', 9.9).key).toBe('mild');
    expect(getSeverityLevel('pasi', 10.0).key).toBe('moderate');
    expect(getSeverityLevel('pasi', 20.0).key).toBe('severe');

    const maxPasi = {
      head: { erythema: 4, induration: 4, desquamation: 4, area: 6 },
      upper: { erythema: 4, induration: 4, desquamation: 4, area: 6 },
      trunk: { erythema: 4, induration: 4, desquamation: 4, area: 6 },
      lower: { erythema: 4, induration: 4, desquamation: 4, area: 6 },
    } as const;
    expect(calculatePasiScore({ ...maxPasi })).toBe(72);
  });

  it('clamps BSA regions to anatomical maximums', () => {
    const bsa = createEmptyBsaData();
    bsa.headNeck = 20; // capped at 9
    bsa.genitalia = 5; // capped at 1
    bsa.anteriorTrunk = -3; // clamped to 0
    bsa.lowerLimbs = 12.5;
    expect(calculateBsaScore(bsa)).toBe(22.5);
    expect(getSeverityLevel('bsa', 0).key).toBe('clear');
    expect(getSeverityLevel('bsa', 2.5).key).toBe('mild');
    expect(getSeverityLevel('bsa', 10).key).toBe('moderate');
    expect(getSeverityLevel('bsa', 10.5).key).toBe('severe');
  });

  it('calculates DLQI and severity bands', () => {
    const dlqi = createEmptyDlqiData();
    dlqi.q1 = 3;
    dlqi.q2 = 2;
    dlqi.q7 = 3;
    expect(calculateDlqiScore(dlqi)).toBe(8);
    expect(getSeverityLevel('dlqi', 1).key).toBe('none');
    expect(getSeverityLevel('dlqi', 5).key).toBe('small');
    expect(getSeverityLevel('dlqi', 8).key).toBe('moderate');
    expect(getSeverityLevel('dlqi', 15).key).toBe('veryLarge');
    expect(getSeverityLevel('dlqi', 25).key).toBe('extremelyLarge');
  });

  it('calculates NAPSI in total and target modes with mode-aware severity', () => {
    const napsi = createEmptyNapsiData();
    napsi.nails.R1.matrix = [true, true, false, false];
    napsi.nails.R1.bed = [true, false, false, false];
    napsi.nails.L3.bed = [true, true, true, true];

    expect(calculateSingleNailScore(napsi.nails.R1.matrix, napsi.nails.R1.bed)).toEqual({
      matrixScore: 2,
      bedScore: 1,
      total: 3,
    });
    expect(calculateNapsiScore(napsi)).toBe(7);

    napsi.mode = 'target';
    napsi.targetFinger = 'R1';
    expect(calculateNapsiScore(napsi)).toBe(3);

    expect(getSeverityLevel('napsi', 0).key).toBe('clear');
    expect(getSeverityLevel('napsi', 6).key).toBe('mild');
    expect(getSeverityLevel('napsi', 24).key).toBe('moderate');
    expect(getSeverityLevel('napsi', 50).key).toBe('severe');
  });
});

describe('Atopic Dermatitis calculators', () => {
  it('calculates EASI for adult and child_under_8 age groups', () => {
    const easi = createEmptyEasiData();
    easi.regions.head = {
      erythema: 2,
      induration: 1,
      excoriation: 1,
      lichenification: 1,
      area: 4,
    };
    expect(calculateEasiRegionSubtotal('head', easi)).toBe(2); // 0.1 * 5 * 4
    expect(calculateEasiScore(easi)).toBe(2);

    easi.ageGroup = 'child_under_8';
    expect(calculateEasiRegionSubtotal('head', easi)).toBe(4); // 0.2 * 5 * 4
    expect(calculateEasiScore(easi)).toBe(4);

    expect(getSeverityLevel('easi', 0).key).toBe('clear');
    expect(getSeverityLevel('easi', 7).key).toBe('mild');
    expect(getSeverityLevel('easi', 21).key).toBe('moderate');
    expect(getSeverityLevel('easi', 22).key).toBe('severe');
    expect(getSeverityLevel('easi', 55).key).toBe('verySevere');
  });

  it('calculates SCORAD objective and total scores accurately', () => {
    const scorad = createEmptyScoradData();
    scorad.extent.anteriorTrunk = 15;
    scorad.extent.rightUpperLimb = 10; // clamped to 9 -> A = 24
    scorad.intensity = {
      erythema: 2,
      edema: 2,
      oozing: 1,
      excoriation: 2,
      lichenification: 1,
      dryness: 2,
    }; // B = 10
    scorad.pruritus = 7.5;
    scorad.sleepLoss = 5.0; // C = 12.5

    const res = evaluateScoradBreakdown(scorad);
    // Obj = 24/5 + 7*10/2 = 4.8 + 35 = 39.8; Total = 52.3
    expect(res.extentA).toBe(24);
    expect(res.intensityB).toBe(10);
    expect(res.subjectiveC).toBe(12.5);
    expect(res.objectiveScore).toBe(39.8);
    expect(res.totalScore).toBe(52.3);
    expect(calculateScoradScore(scorad)).toBe(52.3);
    expect(getSeverityLevel('scorad', 52.3).key).toBe('severe');
  });

  it('calculates POEM and EVA pruritus thresholds', () => {
    const poem = createEmptyPoemData();
    poem.itch = 4;
    poem.sleep = 3;
    poem.dryness = 4;
    expect(calculatePoemScore(poem)).toBe(11);
    expect(getSeverityLevel('poem', 2).key).toBe('clear');
    expect(getSeverityLevel('poem', 7).key).toBe('mild');
    expect(getSeverityLevel('poem', 11).key).toBe('moderate');
    expect(getSeverityLevel('poem', 20).key).toBe('severe');
    expect(getSeverityLevel('poem', 26).key).toBe('verySevere');

    expect(getSeverityLevel('eva_pruritus', 0).key).toBe('noPruritus');
    expect(getSeverityLevel('eva_pruritus', 3.5).key).toBe('mildPruritus');
    expect(getSeverityLevel('eva_pruritus', 5.0).key).toBe('moderatePruritus');
    expect(getSeverityLevel('eva_pruritus', 8.0).key).toBe('severePruritus');
  });
});

describe('Dermoscopy algorithms', () => {
  it('calculates ABCD Stolz TDS and risk bands', () => {
    const abcd = createEmptyAbcdStolzData();
    abcd.asymmetry = 2; // 2.6
    abcd.border = 5; // 0.5
    abcd.colors.darkBrown = true;
    abcd.colors.black = true;
    abcd.colors.blueGray = true; // 1.5
    abcd.structures.network = true;
    abcd.structures.dots = true; // 1.0

    const tds = calculateAbcdStolzScore(abcd);
    expect(tds).toBe(5.6);
    expect(getSeverityLevel('abcd_stolz', 4.5).key).toBe('benign');
    expect(getSeverityLevel('abcd_stolz', 5.0).key).toBe('suspiciousFollowUp');
    expect(getSeverityLevel('abcd_stolz', 5.6).key).toBe('highSuspicion');
  });

  it('calculates 7-point checklist with major/minor weights', () => {
    const sp = createEmptySevenPointData();
    sp.atypicalNetwork = true; // +2
    sp.irregularStreaks = true; // +1
    expect(calculateSevenPointScore(sp)).toBe(3);
    expect(getSeverityLevel('seven_point', 2).key).toBe('lowRisk');
    expect(getSeverityLevel('seven_point', 3).key).toBe('suspicious');
  });

  it('enforces Menzies negative exclusion rules', () => {
    const menzies = createEmptyMenziesData();
    menzies.positiveFeatures.blueWhiteVeil = true;
    menzies.positiveFeatures.pseudopods = true;

    expect(evaluateMenziesResult(menzies)).toEqual({
      positiveCount: 2,
      excludedByBenignRule: false,
      isSuspicious: true,
    });

    menzies.singleColor = true;
    expect(evaluateMenziesResult(menzies)).toEqual({
      positiveCount: 2,
      excludedByBenignRule: true,
      isSuspicious: false,
    });
  });

  it('evaluates 3-point checklist and Chaos & Clues', () => {
    const tp = createEmptyThreePointData();
    tp.asymmetry = true;
    tp.blueWhiteStructures = true;
    expect(calculateThreePointScore(tp)).toBe(2);
    expect(getSeverityLevel('three_point', 1).key).toBe('benign');
    expect(getSeverityLevel('three_point', 2).key).toBe('suspicious');

    const cc = createEmptyChaosCluesData();
    cc.clues.thickLines = true;
    expect(evaluateChaosCluesResult(cc).isSuspicious).toBe(false);
    cc.chaos = true;
    expect(evaluateChaosCluesResult(cc).isSuspicious).toBe(true);
  });
});

describe('Alopecia Areata, HS & Urticaria calculators', () => {
  it('calculates SALT and AASc modifier upgrades', () => {
    const salt = createEmptySaltData();
    salt.vertex = 50; // 20
    salt.occipital = 25; // 6
    expect(calculateSaltScore(salt)).toBe(26);

    const aasc = createEmptyAascData();
    expect(evaluateAascResult(salt, aasc).finalLevel).toBe(1);
    aasc.eyebrowsEyelashes = true;
    const upgraded = evaluateAascResult(salt, aasc);
    expect(upgraded.baseLevel).toBe(1);
    expect(upgraded.finalLevel).toBe(2);
    expect(upgraded.upgraded).toBe(true);
  });

  it('calculates AA Predictive trichoscopy score', () => {
    const pred = createEmptyAaPredictiveData();
    pred.uprightRegrowingHairs = true;
    pred.pigtailHairs = true;
    pred.blackDots = true;
    expect(calculateAaPredictiveScore(pred)).toBe(1);
    expect(getSeverityLevel('aa_predictive', 1).key).toBe('highRegrowth');
    expect(getSeverityLevel('aa_predictive', -2).key).toBe('acuteActivity');
  });

  it('calculates IHS4 weighted lesion score', () => {
    const ihs4 = createEmptyIhs4Data();
    ihs4.nodules = 2; // 2
    ihs4.abscesses = 2; // 4
    ihs4.drainingTunnels = 1; // 4
    expect(calculateIhs4Score(ihs4)).toBe(10);
    expect(getSeverityLevel('ihs4', 3).key).toBe('mild');
    expect(getSeverityLevel('ihs4', 10).key).toBe('moderate');
    expect(getSeverityLevel('ihs4', 11).key).toBe('severe');
  });

  it('calculates UAS7 and UCT scores and cutoffs', () => {
    const uas7 = createEmptyUas7Data();
    uas7.d1 = { wheals: 2, itch: 3 };
    uas7.d2 = { wheals: 1, itch: 2 };
    const breakdown = evaluateUas7Breakdown(uas7);
    expect(breakdown).toEqual({ whealsTotal: 3, itchTotal: 5, totalScore: 8 });
    expect(calculateUas7Score(uas7)).toBe(8);
    expect(getSeverityLevel('uas7', 6).key).toBe('wellControlledUas');
    expect(getSeverityLevel('uas7', 8).key).toBe('mild');
    expect(getSeverityLevel('uas7', 20).key).toBe('moderate');
    expect(getSeverityLevel('uas7', 30).key).toBe('severe');

    const uct = createEmptyUctData();
    uct.q1 = 3;
    uct.q2 = 3;
    uct.q3 = 4;
    uct.q4 = 3;
    expect(calculateUctScore(uct)).toBe(13);
    expect(getSeverityLevel('uct', 11).key).toBe('poorlyControlled');
    expect(getSeverityLevel('uct', 13).key).toBe('wellControlled');
    expect(getSeverityLevel('uct', 16).key).toBe('completeControl');
  });
});

describe('Acne & Vitiligo calculators', () => {
  it('calculates GAGS regional subtotals and total', () => {
    const gags = createEmptyGagsData();
    gags.forehead = 3; // 2 * 3 = 6
    gags.rightCheek = 2; // 2 * 2 = 4
    gags.nose = 1; // 1 * 1 = 1
    gags.chestUpperBack = 4; // 3 * 4 = 12
    expect(calculateGagsRegionSubtotal('forehead', gags)).toBe(6);
    expect(calculateGagsRegionSubtotal('chestUpperBack', gags)).toBe(12);
    expect(calculateGagsScore(gags)).toBe(23);
    expect(getSeverityLevel('gags', 0).key).toBe('clear');
    expect(getSeverityLevel('gags', 18).key).toBe('mild');
    expect(getSeverityLevel('gags', 23).key).toBe('moderate');
    expect(getSeverityLevel('gags', 35).key).toBe('severe');
    expect(getSeverityLevel('gags', 40).key).toBe('verySevere');
  });

  it('calculates VASI total (T-VASI) and facial (F-VASI) subtotals', () => {
    const vasi = createEmptyVasiData();
    vasi.headNeck = { handUnits: 1.5, depigmentation: 50 }; // 0.75
    vasi.hands = { handUnits: 2, depigmentation: 75 }; // 1.5
    vasi.trunk = { handUnits: 4, depigmentation: 25 }; // 1.0

    expect(calculateVasiRegionSubtotal('headNeck', vasi)).toBe(0.75);
    expect(evaluateVasiBreakdown(vasi)).toEqual({
      totalScore: 3.25,
      facialScore: 0.75,
    });
    expect(calculateVasiScore(vasi)).toBe(3.25);
    expect(getSeverityLevel('vasi', 3.25).key).toBe('mild');
    expect(getSeverityLevel('vasi', 10).key).toBe('moderate');
    expect(getSeverityLevel('vasi', 25).key).toBe('severe');
  });

  it('calculates VES across 19 areas with max 87.5%', () => {
    const ves = createEmptyVesData();
    expect(calculateVesScore(ves)).toBe(0);

    ves.face = 2; // 5.5 * 0.15 = 0.825
    ves.chest = 3; // 9.0 * 0.375 = 3.375 -> sum 4.2
    expect(calculateVesScore(ves)).toBe(4.2);
    expect(getSeverityLevel('ves', 4.2).key).toBe('mild');

    for (const key of Object.keys(ves) as Array<keyof typeof ves>) {
      ves[key] = 5;
    }
    expect(calculateVesScore(ves)).toBe(87.5);
    expect(getSeverityLevel('ves', 87.5).key).toBe('severe');
  });
});

describe('Summary & baseline delta helpers', () => {
  it('computes summary scores only for evaluatedScales', () => {
    const draft = createBaseDraft();
    draft.pathology = 'acne';
    draft.gags.forehead = 2; // 4
    draft.acne_iga = 2;
    draft.evaluatedScales = ['gags', 'acne_iga'];

    const summary = computeSummaryScores(draft);
    expect(summary.gags).toBe(4);
    expect(summary.acne_iga).toBe(2);
    expect(summary.pasi).toBeNull();
    expect(summary.dlqi).toBeNull();
  });

  it('computes baseline percentage delta safely', () => {
    expect(computeBaselineDeltaPercent(5, 20)).toBe(-75);
    expect(computeBaselineDeltaPercent(24, 20)).toBe(20);
    expect(computeBaselineDeltaPercent(10, 0)).toBeNull();
    expect(computeBaselineDeltaPercent(null, 20)).toBeNull();
  });
});
