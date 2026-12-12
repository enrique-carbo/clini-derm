import { useState } from 'react';
import { FileDown, FilePlus2, RotateCcw, Save } from 'lucide-react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Tabs, type TabItem } from '../../components/ui/Tabs';
import { cn } from '../../lib/cn';
import {
  selectActivePathology,
  selectActiveScale,
  selectAssessments,
  selectDraft,
  selectPatients,
  selectSelectedPatientId,
  useAppStore,
} from '../../store';
import { getScalesForPathology } from '../pathology/pathologyRegistry';
import { PatientSelectorBar } from '../patients/PatientSelectorBar';
import { BsaCalculator } from './BsaCalculator';
import {
  computeBaselineDeltaPercent,
  computeSummaryScores,
  getSeverityLevel,
} from './calculators';
import { hasUnsavedChanges } from './draftState';
import { AaPredictiveCalculator } from './AaPredictiveCalculator';
import { AascCalculator } from './AascCalculator';
import { AbcdStolzCalculator } from './AbcdStolzCalculator';
import { AcneIgaCalculator } from './AcneIgaCalculator';
import { ChaosCluesCalculator } from './ChaosCluesCalculator';
import { DermoscopyLesionBar } from './DermoscopyLesionBar';
import { DlqiCalculator } from './DlqiCalculator';
import { EasiCalculator } from './EasiCalculator';
import { EvaPainCalculator } from './EvaPainCalculator';
import { EvaPruritusCalculator } from './EvaPruritusCalculator';
import { GagsCalculator } from './GagsCalculator';
import { HsIgaCalculator } from './HsIgaCalculator';
import { HurleyCalculator } from './HurleyCalculator';
import { Ihs4Calculator } from './Ihs4Calculator';
import { MenziesCalculator } from './MenziesCalculator';
import { NapsiCalculator } from './NapsiCalculator';
import { PasiCalculator } from './PasiCalculator';
import { PgaCalculator } from './PgaCalculator';
import { PoemCalculator } from './PoemCalculator';
import { SaltCalculator } from './SaltCalculator';
import { ScoradCalculator } from './ScoradCalculator';
import { SevenPointCalculator } from './SevenPointCalculator';
import { ThreePointCalculator } from './ThreePointCalculator';
import { Uas7Calculator } from './Uas7Calculator';
import { UctCalculator } from './UctCalculator';
import { VasiCalculator } from './VasiCalculator';
import { VesCalculator } from './VesCalculator';
import { SaveAssessmentDialog } from './SaveAssessmentDialog';
import type { ScaleId } from './types';

function formatScaleScore(
  scaleId: ScaleId,
  value: number,
  t: TFunction<['common', 'scales']>
): string {
  switch (scaleId) {
    case 'pasi':
    case 'easi':
    case 'scorad':
    case 'eva_pain':
    case 'eva_pruritus':
      return value.toFixed(1);
    case 'bsa':
    case 'salt':
    case 'ves':
      return `${value.toFixed(1)}%`;
    case 'abcd_stolz':
    case 'vasi':
      return value.toFixed(2);
    case 'aasc':
      return t(`scales:aasc.levels.${value}`);
    case 'hurley':
      return t(`scales:hurley.stages.${value}.short`);
    case 'aa_predictive':
      return value > 0 ? `+${value}` : String(value);
    default:
      return String(value);
  }
}

export function ScaleWorkbench() {
  const { t } = useTranslation(['common', 'scales']);
  const activePathology = useAppStore(selectActivePathology);
  const activeScale = useAppStore(selectActiveScale);
  const draft = useAppStore(selectDraft);
  const selectedPatientId = useAppStore(selectSelectedPatientId);
  const assessments = useAppStore(selectAssessments);
  const patients = useAppStore(selectPatients);

  const setActiveScale = useAppStore((s) => s.setActiveScale);
  const updateDraftMeta = useAppStore((s) => s.updateDraftMeta);
  const resetAllScales = useAppStore((s) => s.resetAllScales);
  const startNewAssessment = useAppStore((s) => s.startNewAssessment);
  const saveDraftAssessment = useAppStore((s) => s.saveDraftAssessment);
  const openReportModal = useAppStore((s) => s.openReportModal);
  const openPatientModal = useAppStore((s) => s.openPatientModal);
  const showToast = useAppStore((s) => s.showToast);

  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingDiscard, setPendingDiscard] = useState<
    'newAssessment' | 'resetScales' | null
  >(null);

  const allowedScales = getScalesForPathology(activePathology);
  const summaryScores = computeSummaryScores(draft);
  const evaluatedScales = allowedScales.filter((scaleId) =>
    draft.evaluatedScales.includes(scaleId)
  );
  const hasDraftData =
    Boolean(draft.id) ||
    evaluatedScales.length > 0 ||
    draft.notes.trim() !== '' ||
    (draft.lesionLabel ?? '').trim() !== '';
  const hasUnsaved = hasUnsavedChanges(draft, assessments);
  const selectedPatient = patients.find((p) => p.id === selectedPatientId);
  const saveSummary = evaluatedScales.flatMap((scaleId) => {
    const value = summaryScores[scaleId];
    if (value === null) return [];
    return [
      {
        id: scaleId,
        label: t(`scales:${scaleId}.code`),
        score: formatScaleScore(scaleId, value, t),
      },
    ];
  });

  // Find earliest saved baseline assessment for selected patient + pathology (+ lesion for dermoscopy)
  const normalizedDraftLesion = (draft.lesionLabel ?? '').trim().toLowerCase();
  const patientVisits = assessments
    .filter(
      (a) =>
        selectedPatientId &&
        a.patientId === selectedPatientId &&
        a.pathology === activePathology &&
        (activePathology !== 'dermoscopy' ||
          !normalizedDraftLesion ||
          (a.lesionLabel ?? '').trim().toLowerCase() === normalizedDraftLesion)
    )
    .sort((a, b) => a.visitDate.localeCompare(b.visitDate));
  const baselineVisit = patientVisits[0];

  const tabItems: TabItem<ScaleId>[] = allowedScales.map((scaleId) => {
    const val = summaryScores[scaleId];
    return {
      id: scaleId,
      label: t(`scales:${scaleId}.code`),
      meta: val === null ? undefined : formatScaleScore(scaleId, val, t),
    };
  });

  const flashToast = (key: string) => {
    showToast(key);
    window.setTimeout(() => showToast(null), 2600);
  };

  const handleRequestSave = () => {
    if (!selectedPatientId) {
      openPatientModal(null);
      return;
    }
    if (evaluatedScales.length === 0) {
      flashToast('save.noScales');
      return;
    }
    setIsSaveDialogOpen(true);
  };

  const handleConfirmSave = async () => {
    setIsSaving(true);
    try {
      const record = await saveDraftAssessment();
      setIsSaveDialogOpen(false);
      flashToast(record ? 'patient.visitSaved' : 'save.noScales');
    } finally {
      setIsSaving(false);
    }
  };

  const requestResetScales = () => {
    if (evaluatedScales.length === 0) {
      resetAllScales();
      return;
    }
    setPendingDiscard('resetScales');
  };

  const requestNewAssessment = () => {
    if (!hasUnsaved) {
      startNewAssessment();
      return;
    }
    setPendingDiscard('newAssessment');
  };

  const confirmDiscard = () => {
    if (pendingDiscard === 'newAssessment') {
      startNewAssessment();
    } else if (pendingDiscard === 'resetScales') {
      resetAllScales();
    }
    setPendingDiscard(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <PatientSelectorBar />

      {activePathology === 'dermoscopy' ? <DermoscopyLesionBar /> : null}

      {/* Live Clinimetric Summary Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-3 sm:overflow-visible sm:pb-0">
        {allowedScales.map((scaleId) => {
          const score = summaryScores[scaleId];
          const isEvaluated = score !== null;
          const severity = getSeverityLevel(scaleId, score, draft);
          const baselineScore = baselineVisit?.scores[scaleId] ?? null;
          const deltaPct = computeBaselineDeltaPercent(score, baselineScore);
          const isSelectedTab = activeScale === scaleId;

          const formattedScore = isEvaluated
            ? formatScaleScore(scaleId, score, t)
            : '—';

          return (
            <button
              key={scaleId}
              type="button"
              onClick={() => setActiveScale(scaleId)}
              className={cn(
                'flex min-w-[132px] sm:min-w-0 shrink-0 flex-col justify-between rounded-xl border p-3.5 sm:p-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                isSelectedTab
                  ? 'border-[var(--accent)] bg-[var(--surface-raised)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] hover:border-[var(--border-strong)]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t(`scales:${scaleId}.code`)}
                </span>
                {deltaPct !== null && baselineVisit?.id !== draft.id ? (
                  <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                  </span>
                ) : null}
              </div>

              <div className="mt-2 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {formattedScore}
              </div>

              <div className="mt-1 text-xs font-medium truncate">
                {isEvaluated ? (
                  <span
                    className={cn(
                      severity.tone === 'clear' && 'text-[var(--status-clear)]',
                      severity.tone === 'mild' && 'text-[var(--status-mild)]',
                      severity.tone === 'moderate' && 'text-[var(--status-moderate)]',
                      severity.tone === 'severe' && 'text-[var(--status-severe)]'
                    )}
                  >
                    {t(`scales:severity.${severity.key}`)}
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)]">—</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Scale Tabs + Action Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={tabItems}
          value={allowedScales.includes(activeScale) ? activeScale : allowedScales[0]}
          onChange={setActiveScale}
          ariaLabel={t('scales:summary.evaluatedScales')}
        />

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Button
            variant="ghost"
            size="sm"
            className="col-span-2 sm:col-span-1"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={requestResetScales}
          >
            {t('scales:summary.resetAll')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FileDown className="h-3.5 w-3.5" />}
            onClick={() => openReportModal(null)}
          >
            {t('common:nav.exportPdf')}
          </Button>
          {hasDraftData ? (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FilePlus2 className="h-3.5 w-3.5" />}
              onClick={requestNewAssessment}
            >
              {t('common:patient.newVisit')}
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={handleRequestSave}
          >
            {draft.id ? t('common:patient.updateVisit') : t('common:patient.saveVisit')}
          </Button>
        </div>
      </div>

      {/* Active Scale Calculator Surface */}
      <Card padding="lg">
        {activeScale === 'pasi' && <PasiCalculator />}
        {activeScale === 'bsa' && <BsaCalculator />}
        {activeScale === 'pga' && <PgaCalculator />}
        {activeScale === 'dlqi' && <DlqiCalculator />}
        {activeScale === 'napsi' && <NapsiCalculator />}
        {activeScale === 'abcd_stolz' && <AbcdStolzCalculator />}
        {activeScale === 'seven_point' && <SevenPointCalculator />}
        {activeScale === 'menzies' && <MenziesCalculator />}
        {activeScale === 'three_point' && <ThreePointCalculator />}
        {activeScale === 'chaos_clues' && <ChaosCluesCalculator />}
        {activeScale === 'salt' && <SaltCalculator />}
        {activeScale === 'aasc' && <AascCalculator />}
        {activeScale === 'aa_predictive' && <AaPredictiveCalculator />}
        {activeScale === 'easi' && <EasiCalculator />}
        {activeScale === 'scorad' && <ScoradCalculator />}
        {activeScale === 'poem' && <PoemCalculator />}
        {activeScale === 'eva_pruritus' && <EvaPruritusCalculator />}
        {activeScale === 'ihs4' && <Ihs4Calculator />}
        {activeScale === 'hurley' && <HurleyCalculator />}
        {activeScale === 'hs_iga' && <HsIgaCalculator />}
        {activeScale === 'eva_pain' && <EvaPainCalculator />}
        {activeScale === 'uas7' && <Uas7Calculator />}
        {activeScale === 'uct' && <UctCalculator />}
        {activeScale === 'gags' && <GagsCalculator />}
        {activeScale === 'acne_iga' && <AcneIgaCalculator />}
        {activeScale === 'vasi' && <VasiCalculator />}
        {activeScale === 'ves' && <VesCalculator />}
      </Card>

      {/* Visit Date & Clinical Notes */}
      <Card padding="md">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor="visit-date"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              {t('common:patient.visitDate')}
            </label>
            <input
              id="visit-date"
              type="date"
              value={draft.visitDate}
              onChange={(e) => updateDraftMeta({ visitDate: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 text-sm font-mono text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="md:col-span-9 flex flex-col gap-1.5">
            <label
              htmlFor="visit-notes"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              {t('common:patient.visitNotes')}
            </label>
            <textarea
              id="visit-notes"
              rows={2}
              value={draft.notes}
              onChange={(e) => updateDraftMeta({ notes: e.target.value })}
              placeholder={t('common:patient.visitNotesPlaceholder')}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      </Card>

      <SaveAssessmentDialog
        open={isSaveDialogOpen}
        isSaving={isSaving}
        isUpdate={Boolean(draft.id)}
        patientName={
          selectedPatient?.fullName ??
          t('common:patient.quickPatientPlaceholder')
        }
        visitDate={draft.visitDate}
        scales={saveSummary}
        onClose={() => setIsSaveDialogOpen(false)}
        onConfirm={() => void handleConfirmSave()}
      />

      <ConfirmDialog
        open={pendingDiscard !== null}
        title={
          pendingDiscard === 'newAssessment'
            ? t('common:discard.newTitle')
            : t('common:discard.resetTitle')
        }
        description={
          pendingDiscard === 'newAssessment'
            ? t('common:discard.newBody')
            : t('common:discard.resetBody')
        }
        confirmLabel={
          pendingDiscard === 'newAssessment'
            ? t('common:discard.confirmNew')
            : t('common:discard.confirmReset')
        }
        cancelLabel={t('common:patient.cancel')}
        tone="danger"
        onConfirm={confirmDiscard}
        onCancel={() => setPendingDiscard(null)}
      />
    </div>
  );
}
