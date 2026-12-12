import type { PathologyId, ScaleId } from '../scales/types';

export interface PathologyDefinition {
  id: PathologyId;
  titleKey: string;
  shortTitleKey: string;
  descriptionKey: string;
  scales: ScaleId[];
  sharedScales: ScaleId[];
}

export const PATHOLOGY_REGISTRY: Record<PathologyId, PathologyDefinition> = {
  psoriasis: {
    id: 'psoriasis',
    titleKey: 'pathology.psoriasis',
    shortTitleKey: 'pathology.psoriasisShort',
    descriptionKey: 'pathology.psoriasisDesc',
    scales: ['pasi', 'bsa', 'pga', 'dlqi', 'napsi'],
    sharedScales: ['bsa', 'pga', 'dlqi'],
  },
  atopic_dermatitis: {
    id: 'atopic_dermatitis',
    titleKey: 'pathology.atopicDermatitis',
    shortTitleKey: 'pathology.atopicDermatitisShort',
    descriptionKey: 'pathology.atopicDermatitisDesc',
    scales: ['easi', 'scorad', 'poem', 'eva_pruritus', 'bsa', 'pga', 'dlqi'],
    sharedScales: ['bsa', 'pga', 'dlqi'],
  },
  dermoscopy: {
    id: 'dermoscopy',
    titleKey: 'pathology.dermoscopy',
    shortTitleKey: 'pathology.dermoscopyShort',
    descriptionKey: 'pathology.dermoscopyDesc',
    scales: ['abcd_stolz', 'seven_point', 'menzies', 'three_point', 'chaos_clues'],
    sharedScales: [],
  },
  alopecia_areata: {
    id: 'alopecia_areata',
    titleKey: 'pathology.alopeciaAreata',
    shortTitleKey: 'pathology.alopeciaAreataShort',
    descriptionKey: 'pathology.alopeciaAreataDesc',
    scales: ['salt', 'aasc', 'aa_predictive'],
    sharedScales: [],
  },
  hidradenitis_suppurativa: {
    id: 'hidradenitis_suppurativa',
    titleKey: 'pathology.hidradenitisSuppurativa',
    shortTitleKey: 'pathology.hidradenitisSuppurativaShort',
    descriptionKey: 'pathology.hidradenitisSuppurativaDesc',
    scales: ['ihs4', 'hurley', 'hs_iga', 'dlqi', 'eva_pain'],
    sharedScales: ['dlqi'],
  },
  chronic_urticaria: {
    id: 'chronic_urticaria',
    titleKey: 'pathology.chronicUrticaria',
    shortTitleKey: 'pathology.chronicUrticariaShort',
    descriptionKey: 'pathology.chronicUrticariaDesc',
    scales: ['uas7', 'uct', 'dlqi'],
    sharedScales: ['dlqi'],
  },
  acne: {
    id: 'acne',
    titleKey: 'pathology.acne',
    shortTitleKey: 'pathology.acneShort',
    descriptionKey: 'pathology.acneDesc',
    scales: ['gags', 'acne_iga', 'dlqi'],
    sharedScales: ['dlqi'],
  },
  vitiligo: {
    id: 'vitiligo',
    titleKey: 'pathology.vitiligo',
    shortTitleKey: 'pathology.vitiligoShort',
    descriptionKey: 'pathology.vitiligoDesc',
    scales: ['vasi', 'ves', 'dlqi'],
    sharedScales: ['dlqi'],
  },
};

export const PATHOLOGY_LIST: PathologyDefinition[] = Object.values(PATHOLOGY_REGISTRY);

export function getScalesForPathology(pathologyId: PathologyId): ScaleId[] {
  return PATHOLOGY_REGISTRY[pathologyId].scales;
}
