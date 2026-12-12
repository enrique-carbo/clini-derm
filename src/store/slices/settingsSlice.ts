import i18n from '../../lib/i18n';
import { getScalesForPathology } from '../../features/pathology/pathologyRegistry';
import type { AppSliceCreator, SettingsSlice } from '../types';

const EMPTY_CLINICIAN_PROFILE = {
  fullName: '',
  license: '',
  center: '',
};

export const createSettingsSlice: AppSliceCreator<SettingsSlice> = (set, get) => ({
  theme: 'system',
  language: 'es',
  activePathology: 'psoriasis',
  clinicianProfile: EMPTY_CLINICIAN_PROFILE,

  setTheme: (theme) => {
    set({ theme }, false, 'settings/setTheme');
  },

  setLanguage: (language) => {
    void i18n.changeLanguage(language);
    set({ language }, false, 'settings/setLanguage');
  },

  setActivePathology: (activePathology) => {
    const allowedScales = getScalesForPathology(activePathology);
    const currentScale = get().activeScale;
    const nextScale = allowedScales.includes(currentScale)
      ? currentScale
      : allowedScales[0];

    set(
      (state) => ({
        activePathology,
        activeScale: nextScale,
        draft: {
          ...state.draft,
          pathology: activePathology,
        },
      }),
      false,
      'settings/setActivePathology'
    );
  },

  setClinicianProfile: (profile) => {
    set(
      {
        clinicianProfile: {
          fullName: profile.fullName.trim(),
          license: profile.license.trim(),
          center: profile.center.trim(),
        },
      },
      false,
      'settings/setClinicianProfile'
    );
  },

  clearClinicianProfile: () => {
    set({ clinicianProfile: EMPTY_CLINICIAN_PROFILE }, false, 'settings/clearClinicianProfile');
  },
});
