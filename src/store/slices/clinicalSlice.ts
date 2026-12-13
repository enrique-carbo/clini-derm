import { applyDatabaseBackup } from '../../db/backup';
import {
  backfillLegacyLesionId,
  loadInitialClinicalData,
  persistAssessmentRecord,
  persistPatientRecord,
  removeAssessmentRecord,
  removePatientRecord,
} from '../../db/repository';
import {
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
  UAS7_DAY_ORDER,
  VASI_REGION_MAX_HANDS,
} from '../../features/scales/calculators';
import { createInitialDraft } from '../../features/scales/draftFactory';
import type {
  AssessmentDraft,
  ClinicalAssessment,
  PatientRecord,
  ScaleId,
} from '../../features/scales/types';
import { getScalesForPathology } from '../../features/pathology/pathologyRegistry';
import { parseLesionNumber } from '../../features/scales/lesionNumbering';
import { APP_VERSION, CLINIMETRIC_ENGINE_VERSION } from '../../lib/appInfo';
import type { AppSliceCreator, ClinicalSlice } from '../types';

function markScaleEvaluated(
  evaluatedScales: ScaleId[],
  scale: ScaleId
): ScaleId[] {
  return evaluatedScales.includes(scale)
    ? evaluatedScales
    : [...evaluatedScales, scale];
}

export const createClinicalSlice: AppSliceCreator<ClinicalSlice> = (set, get) => ({
  isHydrated: false,
  patients: [],
  assessments: [],
  selectedPatientId: '',
  draft: createInitialDraft('', 'psoriasis'),
  pendingScaleReset: null,

  hydrateFromDb: async () => {
    const { patients, assessments } = await loadInitialClinicalData();
    const state = get();

    // Restore the draft recovered from local storage if its patient still
    // exists; otherwise fall back to the previously selected patient or the
    // most recently updated one.
    const selectedPatientId = patients.some((p) => p.id === state.draft.patientId)
      ? state.draft.patientId
      : patients.some((p) => p.id === state.selectedPatientId)
        ? state.selectedPatientId
        : patients[0]?.id ?? '';

    set(
      (current) => ({
        isHydrated: true,
        patients,
        assessments,
        selectedPatientId,
        draft: {
          ...current.draft,
          patientId: selectedPatientId,
          pathology: current.activePathology,
        },
      }),
      false,
      'clinical/hydrateFromDb'
    );
  },

  selectPatient: (patientId) => {
    set(
      (state) => ({
        selectedPatientId: patientId,
        draft: {
          ...state.draft,
          patientId,
        },
      }),
      false,
      'clinical/selectPatient'
    );
  },

  upsertPatient: async (input) => {
    const now = new Date().toISOString();
    const existing = input.id
      ? get().patients.find((p) => p.id === input.id)
      : undefined;

    const record: PatientRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      fullName: input.fullName.trim(),
      recordId: input.recordId.trim(),
      age: input.age,
      sex: input.sex,
      treatment: input.treatment.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await persistPatientRecord(record);

    set(
      (state) => {
        const filtered = state.patients.filter((p) => p.id !== record.id);
        return {
          patients: [record, ...filtered],
          selectedPatientId: record.id,
          draft: {
            ...state.draft,
            patientId: record.id,
          },
        };
      },
      false,
      'clinical/upsertPatient'
    );

    return record;
  },

  deletePatient: async (patientId) => {
    await removePatientRecord(patientId);
    set(
      (state) => {
        const remainingPatients = state.patients.filter((p) => p.id !== patientId);
        const remainingAssessments = state.assessments.filter(
          (a) => a.patientId !== patientId
        );
        const nextPatientId =
          state.selectedPatientId === patientId
            ? remainingPatients[0]?.id ?? ''
            : state.selectedPatientId;

        return {
          patients: remainingPatients,
          assessments: remainingAssessments,
          selectedPatientId: nextPatientId,
          draft: {
            ...state.draft,
            patientId: nextPatientId,
          },
        };
      },
      false,
      'clinical/deletePatient'
    );
  },

  updateDraftMeta: (fields) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          ...fields,
        },
      }),
      false,
      'clinical/updateDraftMeta'
    );
  },

  updatePasiRegion: (region, patch) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          pasi: {
            ...state.draft.pasi,
            [region]: {
              ...state.draft.pasi[region],
              ...patch,
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'pasi'),
        },
      }),
      false,
      'clinical/updatePasiRegion'
    );
  },

  updateBsaRegion: (region, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          bsa: {
            ...state.draft.bsa,
            [region]: value,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'bsa'),
        },
      }),
      false,
      'clinical/updateBsaRegion'
    );
  },

  setPgaValue: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          pga: value,
          evaluatedScales:
            value === null
              ? state.draft.evaluatedScales.filter((s) => s !== 'pga')
              : markScaleEvaluated(state.draft.evaluatedScales, 'pga'),
        },
      }),
      false,
      'clinical/setPgaValue'
    );
  },

  updateDlqiItem: (question, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          dlqi: {
            ...state.draft.dlqi,
            [question]: value,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'dlqi'),
        },
      }),
      false,
      'clinical/updateDlqiItem'
    );
  },

  setNapsiMode: (mode) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          napsi: {
            ...state.draft.napsi,
            mode,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'napsi'),
        },
      }),
      false,
      'clinical/setNapsiMode'
    );
  },

  setNapsiTargetFinger: (targetFinger) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          napsi: {
            ...state.draft.napsi,
            targetFinger,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'napsi'),
        },
      }),
      false,
      'clinical/setNapsiTargetFinger'
    );
  },

  toggleNapsiQuadrant: (finger, layer, quadrantIndex) => {
    set(
      (state) => {
        const currentNail = state.draft.napsi.nails[finger];
        const nextLayer = [...currentNail[layer]] as [
          boolean,
          boolean,
          boolean,
          boolean,
        ];
        nextLayer[quadrantIndex] = !nextLayer[quadrantIndex];

        return {
          draft: {
            ...state.draft,
            napsi: {
              ...state.draft.napsi,
              nails: {
                ...state.draft.napsi.nails,
                [finger]: {
                  ...currentNail,
                  [layer]: nextLayer,
                },
              },
            },
            evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'napsi'),
          },
        };
      },
      false,
      'clinical/toggleNapsiQuadrant'
    );
  },

  setAbcdAsymmetry: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          abcd_stolz: { ...state.draft.abcd_stolz, asymmetry: value },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'abcd_stolz'),
        },
      }),
      false,
      'clinical/setAbcdAsymmetry'
    );
  },

  setAbcdBorder: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          abcd_stolz: { ...state.draft.abcd_stolz, border: value },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'abcd_stolz'),
        },
      }),
      false,
      'clinical/setAbcdBorder'
    );
  },

  toggleAbcdColor: (color) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          abcd_stolz: {
            ...state.draft.abcd_stolz,
            colors: {
              ...state.draft.abcd_stolz.colors,
              [color]: !state.draft.abcd_stolz.colors[color],
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'abcd_stolz'),
        },
      }),
      false,
      'clinical/toggleAbcdColor'
    );
  },

  toggleAbcdStructure: (structure) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          abcd_stolz: {
            ...state.draft.abcd_stolz,
            structures: {
              ...state.draft.abcd_stolz.structures,
              [structure]: !state.draft.abcd_stolz.structures[structure],
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'abcd_stolz'),
        },
      }),
      false,
      'clinical/toggleAbcdStructure'
    );
  },

  toggleSevenPointCriterion: (criterion) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          seven_point: {
            ...state.draft.seven_point,
            [criterion]: !state.draft.seven_point[criterion],
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'seven_point'),
        },
      }),
      false,
      'clinical/toggleSevenPointCriterion'
    );
  },

  toggleMenziesNegative: (field) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          menzies: {
            ...state.draft.menzies,
            [field]: !state.draft.menzies[field],
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'menzies'),
        },
      }),
      false,
      'clinical/toggleMenziesNegative'
    );
  },

  toggleMenziesPositive: (feature) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          menzies: {
            ...state.draft.menzies,
            positiveFeatures: {
              ...state.draft.menzies.positiveFeatures,
              [feature]: !state.draft.menzies.positiveFeatures[feature],
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'menzies'),
        },
      }),
      false,
      'clinical/toggleMenziesPositive'
    );
  },

  toggleThreePointCriterion: (criterion) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          three_point: {
            ...state.draft.three_point,
            [criterion]: !state.draft.three_point[criterion],
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'three_point'),
        },
      }),
      false,
      'clinical/toggleThreePointCriterion'
    );
  },

  toggleChaosCluesChaos: () => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          chaos_clues: {
            ...state.draft.chaos_clues,
            chaos: !state.draft.chaos_clues.chaos,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'chaos_clues'),
        },
      }),
      false,
      'clinical/toggleChaosCluesChaos'
    );
  },

  toggleChaosClueItem: (clue) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          chaos_clues: {
            ...state.draft.chaos_clues,
            clues: {
              ...state.draft.chaos_clues.clues,
              [clue]: !state.draft.chaos_clues.clues[clue],
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'chaos_clues'),
        },
      }),
      false,
      'clinical/toggleChaosClueItem'
    );
  },

  updateSaltZone: (zone, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          salt: {
            ...state.draft.salt,
            [zone]: value,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'salt'),
        },
      }),
      false,
      'clinical/updateSaltZone'
    );
  },

  toggleAascModifier: (modifier) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          aasc: {
            ...state.draft.aasc,
            [modifier]: !state.draft.aasc[modifier],
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'aasc'),
        },
      }),
      false,
      'clinical/toggleAascModifier'
    );
  },

  markAascEvaluated: () => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'aasc'),
        },
      }),
      false,
      'clinical/markAascEvaluated'
    );
  },

  toggleAaPredictiveMarker: (marker) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          aa_predictive: {
            ...state.draft.aa_predictive,
            [marker]: !state.draft.aa_predictive[marker],
          },
          evaluatedScales: markScaleEvaluated(
            state.draft.evaluatedScales,
            'aa_predictive'
          ),
        },
      }),
      false,
      'clinical/toggleAaPredictiveMarker'
    );
  },

  setEasiAgeGroup: (ageGroup) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          easi: {
            ...state.draft.easi,
            ageGroup,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'easi'),
        },
      }),
      false,
      'clinical/setEasiAgeGroup'
    );
  },

  updateEasiRegion: (region, patch) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          easi: {
            ...state.draft.easi,
            regions: {
              ...state.draft.easi.regions,
              [region]: {
                ...state.draft.easi.regions[region],
                ...patch,
              },
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'easi'),
        },
      }),
      false,
      'clinical/updateEasiRegion'
    );
  },

  updateScoradExtent: (region, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          scorad: {
            ...state.draft.scorad,
            extent: {
              ...state.draft.scorad.extent,
              [region]: value,
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'scorad'),
        },
      }),
      false,
      'clinical/updateScoradExtent'
    );
  },

  updateScoradIntensity: (sign, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          scorad: {
            ...state.draft.scorad,
            intensity: {
              ...state.draft.scorad.intensity,
              [sign]: value,
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'scorad'),
        },
      }),
      false,
      'clinical/updateScoradIntensity'
    );
  },

  updateScoradSymptom: (field, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          scorad: {
            ...state.draft.scorad,
            [field]: value,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'scorad'),
        },
      }),
      false,
      'clinical/updateScoradSymptom'
    );
  },

  updatePoemItem: (item, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          poem: {
            ...state.draft.poem,
            [item]: value,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'poem'),
        },
      }),
      false,
      'clinical/updatePoemItem'
    );
  },

  setEvaPruritusValue: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          eva_pruritus: value,
          evaluatedScales:
            value === null
              ? state.draft.evaluatedScales.filter((s) => s !== 'eva_pruritus')
              : markScaleEvaluated(state.draft.evaluatedScales, 'eva_pruritus'),
        },
      }),
      false,
      'clinical/setEvaPruritusValue'
    );
  },

  updateIhs4Field: (field, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          ihs4: {
            ...state.draft.ihs4,
            [field]: Math.max(0, Math.round(value)),
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'ihs4'),
        },
      }),
      false,
      'clinical/updateIhs4Field'
    );
  },

  setHurleyStage: (stage) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          hurley: stage,
          evaluatedScales:
            stage === null
              ? state.draft.evaluatedScales.filter((s) => s !== 'hurley')
              : markScaleEvaluated(state.draft.evaluatedScales, 'hurley'),
        },
      }),
      false,
      'clinical/setHurleyStage'
    );
  },

  setHsIgaValue: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          hs_iga: value,
          evaluatedScales:
            value === null
              ? state.draft.evaluatedScales.filter((s) => s !== 'hs_iga')
              : markScaleEvaluated(state.draft.evaluatedScales, 'hs_iga'),
        },
      }),
      false,
      'clinical/setHsIgaValue'
    );
  },

  setEvaPainValue: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          eva_pain: value,
          evaluatedScales:
            value === null
              ? state.draft.evaluatedScales.filter((s) => s !== 'eva_pain')
              : markScaleEvaluated(state.draft.evaluatedScales, 'eva_pain'),
        },
      }),
      false,
      'clinical/setEvaPainValue'
    );
  },

  updateUas7Day: (day, patch) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          uas7: {
            ...state.draft.uas7,
            [day]: {
              ...state.draft.uas7[day],
              ...patch,
            },
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'uas7'),
        },
      }),
      false,
      'clinical/updateUas7Day'
    );
  },

  applyUas7Day1ToWeek: () => {
    set(
      (state) => {
        const d1 = state.draft.uas7.d1;
        const nextUas7 = { ...state.draft.uas7 };
        for (const day of UAS7_DAY_ORDER) {
          nextUas7[day] = { wheals: d1.wheals, itch: d1.itch };
        }
        return {
          draft: {
            ...state.draft,
            uas7: nextUas7,
            evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'uas7'),
          },
        };
      },
      false,
      'clinical/applyUas7Day1ToWeek'
    );
  },

  updateUctItem: (item, value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          uct: {
            ...state.draft.uct,
            [item]: value,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'uct'),
        },
      }),
      false,
      'clinical/updateUctItem'
    );
  },

  updateGagsRegion: (region, grade) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          gags: {
            ...state.draft.gags,
            [region]: grade,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'gags'),
        },
      }),
      false,
      'clinical/updateGagsRegion'
    );
  },

  setAcneIgaValue: (value) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          acne_iga: value,
          evaluatedScales:
            value === null
              ? state.draft.evaluatedScales.filter((s) => s !== 'acne_iga')
              : markScaleEvaluated(state.draft.evaluatedScales, 'acne_iga'),
        },
      }),
      false,
      'clinical/setAcneIgaValue'
    );
  },

  updateVasiRegion: (region, patch) => {
    set(
      (state) => {
        const current = state.draft.vasi[region];
        const maxHands = VASI_REGION_MAX_HANDS[region];
        const nextHandUnits =
          patch.handUnits !== undefined
            ? Math.max(0, Math.min(maxHands, patch.handUnits))
            : current.handUnits;
        const nextDepig =
          patch.depigmentation !== undefined
            ? patch.depigmentation
            : current.depigmentation;

        return {
          draft: {
            ...state.draft,
            vasi: {
              ...state.draft.vasi,
              [region]: {
                handUnits: nextHandUnits,
                depigmentation: nextDepig,
              },
            },
            evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'vasi'),
          },
        };
      },
      false,
      'clinical/updateVasiRegion'
    );
  },

  updateVesArea: (area, grade) => {
    set(
      (state) => ({
        draft: {
          ...state.draft,
          ves: {
            ...state.draft.ves,
            [area]: grade,
          },
          evaluatedScales: markScaleEvaluated(state.draft.evaluatedScales, 'ves'),
        },
      }),
      false,
      'clinical/updateVesArea'
    );
  },

  resetScale: (scale) => {
    if (!get().draft.evaluatedScales.includes(scale)) {
      get().applyScaleReset(scale);
      return;
    }
    set(
      { pendingScaleReset: scale },
      false,
      'clinical/requestScaleReset'
    );
  },

  confirmScaleReset: () => {
    const scale = get().pendingScaleReset;
    if (scale) get().applyScaleReset(scale);
    set({ pendingScaleReset: null }, false, 'clinical/confirmScaleReset');
  },

  cancelScaleReset: () =>
    set({ pendingScaleReset: null }, false, 'clinical/cancelScaleReset'),

  applyScaleReset: (scale) => {
    set(
      (state) => {
        const nextEvaluated = state.draft.evaluatedScales.filter((s) => s !== scale);
        switch (scale) {
          case 'pasi':
            return {
              draft: {
                ...state.draft,
                pasi: createEmptyPasiData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'bsa':
            return {
              draft: {
                ...state.draft,
                bsa: createEmptyBsaData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'pga':
            return {
              draft: {
                ...state.draft,
                pga: null,
                evaluatedScales: nextEvaluated,
              },
            };
          case 'dlqi':
            return {
              draft: {
                ...state.draft,
                dlqi: createEmptyDlqiData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'napsi':
            return {
              draft: {
                ...state.draft,
                napsi: createEmptyNapsiData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'abcd_stolz':
            return {
              draft: {
                ...state.draft,
                abcd_stolz: createEmptyAbcdStolzData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'seven_point':
            return {
              draft: {
                ...state.draft,
                seven_point: createEmptySevenPointData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'menzies':
            return {
              draft: {
                ...state.draft,
                menzies: createEmptyMenziesData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'three_point':
            return {
              draft: {
                ...state.draft,
                three_point: createEmptyThreePointData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'chaos_clues':
            return {
              draft: {
                ...state.draft,
                chaos_clues: createEmptyChaosCluesData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'salt':
            return {
              draft: {
                ...state.draft,
                salt: createEmptySaltData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'aasc':
            return {
              draft: {
                ...state.draft,
                aasc: createEmptyAascData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'aa_predictive':
            return {
              draft: {
                ...state.draft,
                aa_predictive: createEmptyAaPredictiveData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'easi':
            return {
              draft: {
                ...state.draft,
                easi: createEmptyEasiData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'scorad':
            return {
              draft: {
                ...state.draft,
                scorad: createEmptyScoradData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'poem':
            return {
              draft: {
                ...state.draft,
                poem: createEmptyPoemData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'eva_pruritus':
            return {
              draft: {
                ...state.draft,
                eva_pruritus: null,
                evaluatedScales: nextEvaluated,
              },
            };
          case 'ihs4':
            return {
              draft: {
                ...state.draft,
                ihs4: createEmptyIhs4Data(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'hurley':
            return {
              draft: {
                ...state.draft,
                hurley: null,
                evaluatedScales: nextEvaluated,
              },
            };
          case 'hs_iga':
            return {
              draft: {
                ...state.draft,
                hs_iga: null,
                evaluatedScales: nextEvaluated,
              },
            };
          case 'eva_pain':
            return {
              draft: {
                ...state.draft,
                eva_pain: null,
                evaluatedScales: nextEvaluated,
              },
            };
          case 'uas7':
            return {
              draft: {
                ...state.draft,
                uas7: createEmptyUas7Data(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'uct':
            return {
              draft: {
                ...state.draft,
                uct: createEmptyUctData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'gags':
            return {
              draft: {
                ...state.draft,
                gags: createEmptyGagsData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'acne_iga':
            return {
              draft: {
                ...state.draft,
                acne_iga: null,
                evaluatedScales: nextEvaluated,
              },
            };
          case 'vasi':
            return {
              draft: {
                ...state.draft,
                vasi: createEmptyVasiData(),
                evaluatedScales: nextEvaluated,
              },
            };
          case 'ves':
            return {
              draft: {
                ...state.draft,
                ves: createEmptyVesData(),
                evaluatedScales: nextEvaluated,
              },
            };
        }
      },
      false,
      'clinical/resetScale'
    );
  },

  resetAllScales: () => {
    set(
      (state) => ({
        draft: {
          ...createInitialDraft(state.selectedPatientId, state.activePathology),
          id: state.draft.id,
          visitDate: state.draft.visitDate,
          lesionLabel: state.draft.lesionLabel ?? '',
          lesionLocation: state.draft.lesionLocation ?? null,
          notes: state.draft.notes,
        },
      }),
      false,
      'clinical/resetAllScales'
    );
  },

  loadAssessmentIntoDraft: (assessmentId) => {
    const target = get().assessments.find((a) => a.id === assessmentId);
    if (!target) return;

    set(
      {
        selectedPatientId: target.patientId,
        activePathology: target.pathology,
        activeView: 'workspace',
        draft: {
          id: target.id,
          patientId: target.patientId,
          pathology: target.pathology,
          visitDate: target.visitDate,
          lesionLabel: target.lesionLabel ?? '',
          lesionId: target.lesionId,
          lesionNumber: target.lesionNumber,
          lesionLocation: target.lesionLocation
            ? { ...target.lesionLocation }
            : null,
          notes: target.notes,
          pasi: structuredClone(target.pasi ?? createEmptyPasiData()),
          bsa: structuredClone(target.bsa ?? createEmptyBsaData()),
          pga: target.pga ?? null,
          dlqi: structuredClone(target.dlqi ?? createEmptyDlqiData()),
          napsi: structuredClone(target.napsi ?? createEmptyNapsiData()),
          abcd_stolz: structuredClone(
            target.abcd_stolz ?? createEmptyAbcdStolzData()
          ),
          seven_point: structuredClone(
            target.seven_point ?? createEmptySevenPointData()
          ),
          menzies: structuredClone(target.menzies ?? createEmptyMenziesData()),
          three_point: structuredClone(
            target.three_point ?? createEmptyThreePointData()
          ),
          chaos_clues: structuredClone(
            target.chaos_clues ?? createEmptyChaosCluesData()
          ),
          salt: structuredClone(target.salt ?? createEmptySaltData()),
          aasc: structuredClone(target.aasc ?? createEmptyAascData()),
          aa_predictive: structuredClone(
            target.aa_predictive ?? createEmptyAaPredictiveData()
          ),
          easi: structuredClone(target.easi ?? createEmptyEasiData()),
          scorad: structuredClone(target.scorad ?? createEmptyScoradData()),
          poem: structuredClone(target.poem ?? createEmptyPoemData()),
          eva_pruritus: target.eva_pruritus ?? null,
          ihs4: structuredClone(target.ihs4 ?? createEmptyIhs4Data()),
          hurley: target.hurley ?? null,
          hs_iga: target.hs_iga ?? null,
          eva_pain: target.eva_pain ?? null,
          uas7: structuredClone(target.uas7 ?? createEmptyUas7Data()),
          uct: structuredClone(target.uct ?? createEmptyUctData()),
          gags: structuredClone(target.gags ?? createEmptyGagsData()),
          acne_iga: target.acne_iga ?? null,
          vasi: structuredClone(target.vasi ?? createEmptyVasiData()),
          ves: structuredClone(target.ves ?? createEmptyVesData()),
          evaluatedScales: [...target.evaluatedScales],
        },
      },
      false,
      'clinical/loadAssessmentIntoDraft'
    );
  },

  startNewAssessment: () => {
    set(
      (state) => ({
        draft: createInitialDraft(state.selectedPatientId, state.activePathology),
      }),
      false,
      'clinical/startNewAssessment'
    );
  },

  saveDraftAssessment: async () => {
    const state = get();
    const now = new Date().toISOString();
    const draft = state.draft;
    const patientId = draft.patientId || state.selectedPatientId;

    // Never fabricate an evaluation: a scale only counts once the user has
    // actually entered data in it, and only if it belongs to the active
    // pathology.
    const allowedScales = getScalesForPathology(state.activePathology);
    const evaluatedScales = draft.evaluatedScales.filter((scale) =>
      allowedScales.includes(scale)
    );

    if (!patientId || evaluatedScales.length === 0) {
      return null;
    }

    const existing = draft.id
      ? state.assessments.find((a) => a.id === draft.id)
      : undefined;

    const lesionLabel = draft.lesionLabel?.trim() ?? '';
    let lesionId = draft.lesionId;
    let lesionNumber = draft.lesionNumber;
    let backfilledIds: string[] = [];

    if (state.activePathology === 'dermoscopy' && lesionLabel) {
      if (lesionNumber === undefined) {
        const usedNumbers = state.assessments
          .filter(
            (a) => a.patientId === patientId && a.pathology === 'dermoscopy'
          )
          .map((a) => a.lesionNumber ?? parseLesionNumber(a.lesionLabel ?? ''))
          .filter((value): value is number => value !== null);
        lesionNumber = Math.max(0, ...usedNumbers) + 1;
      }
      lesionId ??= crypto.randomUUID();
      backfilledIds = await backfillLegacyLesionId(
        patientId,
        lesionLabel,
        lesionId,
        lesionNumber
      );
    }

    const normalizedDraft: AssessmentDraft = {
      ...draft,
      patientId,
      pathology: state.activePathology,
      lesionLabel,
      lesionId,
      lesionNumber,
      lesionLocation: draft.lesionLocation ? { ...draft.lesionLocation } : null,
      evaluatedScales,
    };

    const record: ClinicalAssessment = {
      ...normalizedDraft,
      id: existing?.id ?? crypto.randomUUID(),
      scores: computeSummaryScores(normalizedDraft),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      engineVersion: CLINIMETRIC_ENGINE_VERSION,
      appVersion: APP_VERSION,
    };

    await persistAssessmentRecord(record);

    const backfilled = new Set(backfilledIds);

    set(
      (prev) => {
        const filtered = prev.assessments.filter((a) => a.id !== record.id);
        const assessments = [record, ...filtered]
          .map((a) =>
            backfilled.has(a.id) ? { ...a, lesionId, lesionNumber } : a
          )
          .sort((a, b) => b.visitDate.localeCompare(a.visitDate));

        return {
          assessments,
          draft: {
            ...normalizedDraft,
            id: record.id,
          },
        };
      },
      false,
      'clinical/saveDraftAssessment'
    );

    return record;
  },

  deleteAssessment: async (assessmentId) => {
    await removeAssessmentRecord(assessmentId);
    set(
      (state) => ({
        assessments: state.assessments.filter((a) => a.id !== assessmentId),
        draft:
          state.draft.id === assessmentId
            ? createInitialDraft(state.selectedPatientId, state.activePathology)
            : state.draft,
      }),
      false,
      'clinical/deleteAssessment'
    );
  },

  importBackup: async (payload, mode) => {
    await applyDatabaseBackup(payload, mode);
    await get().hydrateFromDb();
    if (mode === 'replace') {
      set(
        (state) => ({
          draft: createInitialDraft(state.selectedPatientId, state.activePathology),
        }),
        false,
        'clinical/importBackupResetDraft'
      );
    }
  },
});
