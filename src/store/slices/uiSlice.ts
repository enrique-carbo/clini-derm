import type { AppSliceCreator, UiSlice } from '../types';

export const createUiSlice: AppSliceCreator<UiSlice> = (set) => ({
  activeView: 'workspace',
  activeScale: 'pasi',
  isPatientModalOpen: false,
  editingPatientId: null,
  isReportModalOpen: false,
  reportAssessmentId: null,
  isBackupModalOpen: false,
  isClinicianProfileModalOpen: false,
  isMobileSettingsOpen: false,
  toastKey: null,

  setActiveView: (activeView) => set({ activeView }, false, 'ui/setActiveView'),

  setActiveScale: (activeScale) => set({ activeScale }, false, 'ui/setActiveScale'),

  openPatientModal: (patientId = null) =>
    set(
      { isPatientModalOpen: true, editingPatientId: patientId },
      false,
      'ui/openPatientModal'
    ),

  closePatientModal: () =>
    set(
      { isPatientModalOpen: false, editingPatientId: null },
      false,
      'ui/closePatientModal'
    ),

  openReportModal: (assessmentId = null) =>
    set(
      { isReportModalOpen: true, reportAssessmentId: assessmentId },
      false,
      'ui/openReportModal'
    ),

  closeReportModal: () =>
    set(
      { isReportModalOpen: false, reportAssessmentId: null },
      false,
      'ui/closeReportModal'
    ),

  openBackupModal: () =>
    set({ isBackupModalOpen: true, isMobileSettingsOpen: false }, false, 'ui/openBackupModal'),

  closeBackupModal: () =>
    set({ isBackupModalOpen: false }, false, 'ui/closeBackupModal'),

  openClinicianProfileModal: () =>
    set(
      { isClinicianProfileModalOpen: true, isMobileSettingsOpen: false },
      false,
      'ui/openClinicianProfileModal'
    ),

  closeClinicianProfileModal: () =>
    set({ isClinicianProfileModalOpen: false }, false, 'ui/closeClinicianProfileModal'),

  openMobileSettings: () =>
    set({ isMobileSettingsOpen: true }, false, 'ui/openMobileSettings'),

  closeMobileSettings: () =>
    set({ isMobileSettingsOpen: false }, false, 'ui/closeMobileSettings'),

  showToast: (toastKey) => set({ toastKey }, false, 'ui/showToast'),
});
