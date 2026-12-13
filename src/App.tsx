import { useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import { PathologyView } from './features/pathology/PathologyView';
import { BackupModal } from './features/patients/BackupModal';
import { PatientModal } from './features/patients/PatientModal';
import { VisitHistoryPanel } from './features/patients/VisitHistoryPanel';
import { ClinicianProfileModal } from './features/reports/ClinicianProfileModal';
import { ReportPreviewModal } from './features/reports/ReportPreviewModal';
import { ScaleWorkbench } from './features/scales/ScaleWorkbench';
import { ScaleResetConfirmDialog } from './features/scales/ScaleResetConfirmDialog';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useThemeEffect } from './hooks/useThemeEffect';
import i18n from './lib/i18n';
import {
  selectActiveView,
  selectLanguage,
  useAppStore,
} from './store';

export default function App() {
  useThemeEffect();

  const isOnline = useOnlineStatus();
  const activeView = useAppStore(selectActiveView);
  const language = useAppStore(selectLanguage);
  const hydrateFromDb = useAppStore((s) => s.hydrateFromDb);
  const setOnline = useAppStore((s) => s.setOnline);

  useEffect(() => {
    void hydrateFromDb();
  }, [hydrateFromDb]);

  useEffect(() => {
    setOnline(isOnline);
  }, [isOnline, setOnline]);

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [language]);

  return (
    <AppShell>
      {activeView === 'workspace' && <ScaleWorkbench />}
      {activeView === 'history' && <VisitHistoryPanel />}
      {activeView === 'pathology' && <PathologyView />}

      <PatientModal />
      <ReportPreviewModal />
      <ClinicianProfileModal />
      <BackupModal />
      <ScaleResetConfirmDialog />
    </AppShell>
  );
}
