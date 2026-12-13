import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { ScaleId } from './types';

type ScaleComponent = LazyExoticComponent<ComponentType>;

/**
 * Each calculator is a separate chunk. Only the scale the clinician opens is
 * downloaded; the initial bundle no longer carries all 27 implementations.
 */
export const SCALE_COMPONENTS: Record<ScaleId, ScaleComponent> = {
  pasi: lazy(() =>
    import('./PasiCalculator').then((m) => ({ default: m.PasiCalculator }))
  ),
  bsa: lazy(() =>
    import('./BsaCalculator').then((m) => ({ default: m.BsaCalculator }))
  ),
  pga: lazy(() =>
    import('./PgaCalculator').then((m) => ({ default: m.PgaCalculator }))
  ),
  dlqi: lazy(() =>
    import('./DlqiCalculator').then((m) => ({ default: m.DlqiCalculator }))
  ),
  napsi: lazy(() =>
    import('./NapsiCalculator').then((m) => ({ default: m.NapsiCalculator }))
  ),
  abcd_stolz: lazy(() =>
    import('./AbcdStolzCalculator').then((m) => ({
      default: m.AbcdStolzCalculator,
    }))
  ),
  seven_point: lazy(() =>
    import('./SevenPointCalculator').then((m) => ({
      default: m.SevenPointCalculator,
    }))
  ),
  menzies: lazy(() =>
    import('./MenziesCalculator').then((m) => ({ default: m.MenziesCalculator }))
  ),
  three_point: lazy(() =>
    import('./ThreePointCalculator').then((m) => ({
      default: m.ThreePointCalculator,
    }))
  ),
  chaos_clues: lazy(() =>
    import('./ChaosCluesCalculator').then((m) => ({
      default: m.ChaosCluesCalculator,
    }))
  ),
  salt: lazy(() =>
    import('./SaltCalculator').then((m) => ({ default: m.SaltCalculator }))
  ),
  aasc: lazy(() =>
    import('./AascCalculator').then((m) => ({ default: m.AascCalculator }))
  ),
  aa_predictive: lazy(() =>
    import('./AaPredictiveCalculator').then((m) => ({
      default: m.AaPredictiveCalculator,
    }))
  ),
  easi: lazy(() =>
    import('./EasiCalculator').then((m) => ({ default: m.EasiCalculator }))
  ),
  scorad: lazy(() =>
    import('./ScoradCalculator').then((m) => ({ default: m.ScoradCalculator }))
  ),
  poem: lazy(() =>
    import('./PoemCalculator').then((m) => ({ default: m.PoemCalculator }))
  ),
  eva_pruritus: lazy(() =>
    import('./EvaPruritusCalculator').then((m) => ({
      default: m.EvaPruritusCalculator,
    }))
  ),
  ihs4: lazy(() =>
    import('./Ihs4Calculator').then((m) => ({ default: m.Ihs4Calculator }))
  ),
  hurley: lazy(() =>
    import('./HurleyCalculator').then((m) => ({ default: m.HurleyCalculator }))
  ),
  hs_iga: lazy(() =>
    import('./HsIgaCalculator').then((m) => ({ default: m.HsIgaCalculator }))
  ),
  eva_pain: lazy(() =>
    import('./EvaPainCalculator').then((m) => ({ default: m.EvaPainCalculator }))
  ),
  uas7: lazy(() =>
    import('./Uas7Calculator').then((m) => ({ default: m.Uas7Calculator }))
  ),
  uct: lazy(() =>
    import('./UctCalculator').then((m) => ({ default: m.UctCalculator }))
  ),
  gags: lazy(() =>
    import('./GagsCalculator').then((m) => ({ default: m.GagsCalculator }))
  ),
  acne_iga: lazy(() =>
    import('./AcneIgaCalculator').then((m) => ({
      default: m.AcneIgaCalculator,
    }))
  ),
  vasi: lazy(() =>
    import('./VasiCalculator').then((m) => ({ default: m.VasiCalculator }))
  ),
  ves: lazy(() =>
    import('./VesCalculator').then((m) => ({ default: m.VesCalculator }))
  ),
};

export const DermoscopyLesionBarLazy: ScaleComponent = lazy(() =>
  import('./DermoscopyLesionBar').then((m) => ({
    default: m.DermoscopyLesionBar,
  }))
);
