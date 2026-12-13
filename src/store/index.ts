import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createClinicalSlice } from './slices/clinicalSlice';
import { createConnectivitySlice } from './slices/connectivitySlice';
import { createSettingsSlice } from './slices/settingsSlice';
import { createUiSlice } from './slices/uiSlice';
import type { AppStoreState } from './types';

export const useAppStore = create<AppStoreState>()(
  devtools(
    persist(
      (...a) => ({
        ...createSettingsSlice(...a),
        ...createUiSlice(...a),
        ...createClinicalSlice(...a),
        ...createConnectivitySlice(...a),
      }),
      {
        name: 'cliniderm-settings',
        version: 2,
        migrate: (persistedState, version) => {
          // Older persisted states had no draft. Never restore a draft whose
          // shape may be missing fields added by newer scales.
          if (version < 2) {
            if (persistedState && typeof persistedState === 'object') {
              const { draft: _legacyDraft, ...rest } = persistedState as Record<
                string,
                unknown
              >;
              return rest as unknown as AppStoreState;
            }
          }
          return persistedState as AppStoreState;
        },
        partialize: (state) => ({
          theme: state.theme,
          language: state.language,
          activePathology: state.activePathology,
          selectedPatientId: state.selectedPatientId,
          clinicianProfile: state.clinicianProfile,
          // Persist the in-progress draft so a reload, an app update or a
          // browser restart never discards an unfinished assessment.
          draft: state.draft,
        }),
      }
    ),
    { name: 'CliniDermStore' }
  )
);

// Atomic selectors — prevent unnecessary re-renders across components
export const selectTheme = (s: AppStoreState) => s.theme;
export const selectLanguage = (s: AppStoreState) => s.language;
export const selectActivePathology = (s: AppStoreState) => s.activePathology;
export const selectClinicianProfile = (s: AppStoreState) => s.clinicianProfile;

export const selectActiveView = (s: AppStoreState) => s.activeView;
export const selectActiveScale = (s: AppStoreState) => s.activeScale;
export const selectIsPatientModalOpen = (s: AppStoreState) => s.isPatientModalOpen;
export const selectEditingPatientId = (s: AppStoreState) => s.editingPatientId;
export const selectIsReportModalOpen = (s: AppStoreState) => s.isReportModalOpen;
export const selectReportAssessmentId = (s: AppStoreState) => s.reportAssessmentId;
export const selectIsBackupModalOpen = (s: AppStoreState) => s.isBackupModalOpen;
export const selectIsClinicianProfileModalOpen = (s: AppStoreState) =>
  s.isClinicianProfileModalOpen;
export const selectIsMobileSettingsOpen = (s: AppStoreState) => s.isMobileSettingsOpen;
export const selectToastKey = (s: AppStoreState) => s.toastKey;

export const selectIsHydrated = (s: AppStoreState) => s.isHydrated;
export const selectPatients = (s: AppStoreState) => s.patients;
export const selectAssessments = (s: AppStoreState) => s.assessments;
export const selectSelectedPatientId = (s: AppStoreState) => s.selectedPatientId;
export const selectDraft = (s: AppStoreState) => s.draft;

export const selectIsOnline = (s: AppStoreState) => s.isOnline;
export const selectPendingScaleReset = (s: AppStoreState) => s.pendingScaleReset;
