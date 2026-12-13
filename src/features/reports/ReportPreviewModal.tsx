import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileDown, FileText, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { cn } from '../../lib/cn';
import { getAssessmentVersions } from './reportVersions';
import {
  selectAssessments,
  selectClinicianProfile,
  selectDraft,
  selectIsReportModalOpen,
  selectPatients,
  selectReportAssessmentId,
  useAppStore,
} from '../../store';
import { PATHOLOGY_REGISTRY } from '../pathology/pathologyRegistry';
import { computeSummaryScores, getSeverityLevel } from '../scales/calculators';
import type { ScaleScoresSummary } from '../scales/types';
import {
  downloadClinicalMarkdownReport,
  generateClinicalMarkdownString,
} from './markdownGenerator';

type PreviewMode = 'summary' | 'markdown';

export function ReportPreviewModal() {
  const { t } = useTranslation(['common', 'scales', 'report']);
  const isOpen = useAppStore(selectIsReportModalOpen);
  const reportAssessmentId = useAppStore(selectReportAssessmentId);
  const assessments = useAppStore(selectAssessments);
  const draft = useAppStore(selectDraft);
  const patients = useAppStore(selectPatients);
  const clinicianProfile = useAppStore(selectClinicianProfile);
  const closeReportModal = useAppStore((s) => s.closeReportModal);
  const setClinicianProfile = useAppStore((s) => s.setClinicianProfile);

  const [clinician, setClinician] = useState(clinicianProfile.fullName);
  const [license, setLicense] = useState(clinicianProfile.license);
  const [center, setCenter] = useState(clinicianProfile.center);
  const [includeBreakdown, setIncludeBreakdown] = useState(true);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('summary');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [savedProfileFeedback, setSavedProfileFeedback] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const profileTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setClinician(clinicianProfile.fullName);
    setLicense(clinicianProfile.license);
    setCenter(clinicianProfile.center);
    setSavedProfileFeedback(false);
  }, [isOpen, clinicianProfile]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (profileTimerRef.current !== null) {
        window.clearTimeout(profileTimerRef.current);
      }
    };
  }, []);

  const savedAssessment = reportAssessmentId
    ? assessments.find((a) => a.id === reportAssessmentId)
    : undefined;
  const targetAssessment = savedAssessment ?? draft;

  const patient = patients.find((p) => p.id === targetAssessment.patientId);
  const scores: ScaleScoresSummary = savedAssessment
    ? savedAssessment.scores
    : computeSummaryScores(draft);

  const targetLesionKey = (targetAssessment.lesionLabel ?? '').trim().toLowerCase();
  const baseline = assessments
    .filter(
      (a) =>
        targetAssessment.patientId &&
        a.patientId === targetAssessment.patientId &&
        a.pathology === targetAssessment.pathology &&
        (targetAssessment.pathology !== 'dermoscopy' ||
          !targetLesionKey ||
          (a.lesionLabel ?? '').trim().toLowerCase() === targetLesionKey)
    )
    .sort((a, b) => a.visitDate.localeCompare(b.visitDate))[0];

  const pathologyScales = PATHOLOGY_REGISTRY[targetAssessment.pathology].scales;
  const reportVersions = getAssessmentVersions(targetAssessment);

  const markdownContent = useMemo(
    () =>
      generateClinicalMarkdownString({
        assessment: targetAssessment,
        patient,
        baseline,
        clinician,
        license,
        center,
        includeBreakdown,
        t,
      }),
    [
      targetAssessment,
      patient,
      baseline,
      clinician,
      license,
      center,
      includeBreakdown,
      t,
    ]
  );

  const hasChangesFromProfile =
    clinician.trim() !== clinicianProfile.fullName ||
    license.trim() !== clinicianProfile.license ||
    center.trim() !== clinicianProfile.center;

  const hasAnyClinicianField = Boolean(
    clinician.trim() || license.trim() || center.trim()
  );

  const handleSaveDefaultProfile = () => {
    setClinicianProfile({
      fullName: clinician,
      license,
      center,
    });
    setSavedProfileFeedback(true);
    if (profileTimerRef.current !== null) {
      window.clearTimeout(profileTimerRef.current);
    }
    profileTimerRef.current = window.setTimeout(() => {
      setSavedProfileFeedback(false);
    }, 2200);
  };

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    setPdfError(null);
    try {
      // jsPDF and html2canvas are only needed when the user exports a PDF.
      const { generateClinicalPdfReport } = await import('./pdfGenerator');
      generateClinicalPdfReport({
        assessment: targetAssessment,
        patient,
        baseline,
        clinician,
        license,
        center,
        includeBreakdown,
        t,
      });
      closeReportModal();
    } catch (error) {
      console.error('PDF generation failed', error);
      setPdfError(t('report:pdfError'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadMarkdown = () => {
    downloadClinicalMarkdownReport({
      assessment: targetAssessment,
      patient,
      baseline,
      clinician,
      license,
      center,
      includeBreakdown,
      t,
    });
  };

  const handleCopyMarkdown = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdownContent);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = markdownContent;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedMarkdown(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedMarkdown(false);
      }, 2200);
    } catch {
      // Fallback copy unavailable in restricted context
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={closeReportModal}
      title={t('report:previewTitle')}
      subtitle={t('report:previewSubtitle')}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label={t('report:clinicianLabel')}
              placeholder={t('report:clinicianPlaceholder')}
              value={clinician}
              onChange={(e) => setClinician(e.target.value)}
            />
            <Input
              label={t('report:licenseLabel')}
              placeholder={t('report:licensePlaceholder')}
              value={license}
              onChange={(e) => setLicense(e.target.value)}
            />
            <Input
              label={t('report:centerLabel')}
              placeholder={t('report:centerPlaceholder')}
              value={center}
              onChange={(e) => setCenter(e.target.value)}
            />
          </div>

          {hasAnyClinicianField && (hasChangesFromProfile || savedProfileFeedback) ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveDefaultProfile}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                {savedProfileFeedback ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--status-clear)]" aria-hidden="true" />
                    <span className="text-[var(--status-clear)]">
                      {t('report:savedAsDefault')}
                    </span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('report:saveAsDefault')}</span>
                  </>
                )}
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={includeBreakdown}
              onChange={(e) => setIncludeBreakdown(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
            />
            <span>{t('report:includeBreakdown')}</span>
          </label>

          <div
            role="tablist"
            aria-label={t('report:previewTitle')}
            className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1"
          >
            {(['summary', 'markdown'] as const).map((mode) => {
              const isSelected = previewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setPreviewMode(mode)}
                  className={cn(
                    'min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]',
                    isSelected
                      ? 'bg-[var(--surface-raised)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {mode === 'summary'
                    ? t('report:previewTabSummary')
                    : t('report:previewTabMarkdown')}
                </button>
              );
            })}
          </div>
        </div>

        {previewMode === 'summary' ? (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  {patient?.fullName || t('common:patient.quickPatientPlaceholder')}
                </span>
                {targetAssessment.lesionLabel?.trim() ? (
                  <span className="font-medium text-[var(--accent)]">
                    · {targetAssessment.lesionLabel.trim()}
                  </span>
                ) : null}
              </div>
              <span className="font-mono text-[var(--text-muted)] tabular-nums">
                {targetAssessment.visitDate}
              </span>
            </div>

            <div className="mt-3 divide-y divide-[var(--border-subtle)]">
              {pathologyScales.map((scaleId) => {
                const val = scores[scaleId];
                const sev = getSeverityLevel(scaleId, val, targetAssessment);
                const formattedVal =
                  val === null
                    ? '—'
                    : scaleId === 'bsa' || scaleId === 'salt' || scaleId === 'ves'
                      ? `${val.toFixed(1)}%`
                      : scaleId === 'pasi' ||
                          scaleId === 'easi' ||
                          scaleId === 'scorad' ||
                          scaleId === 'eva_pain' ||
                          scaleId === 'eva_pruritus'
                        ? val.toFixed(1)
                        : scaleId === 'abcd_stolz' || scaleId === 'vasi'
                          ? val.toFixed(2)
                          : scaleId === 'aasc'
                            ? t(`scales:aasc.levels.${val}`)
                            : scaleId === 'hurley'
                              ? t(`scales:hurley.stages.${val}.short`)
                              : scaleId === 'aa_predictive' && val > 0
                                ? `+${val}`
                                : String(val);

                return (
                  <div
                    key={scaleId}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {t(`scales:${scaleId}.code`)}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {formattedVal}
                      </span>
                      <span className="text-[var(--text-muted)] w-40 text-right truncate">
                        {val !== null ? t(`scales:severity.${sev.key}`) : '—'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <pre className="max-h-72 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
            {markdownContent}
          </pre>
        )}

        <div className="flex flex-col gap-1 border-t border-[var(--border-subtle)] pt-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
          <p>{t('report:disclaimer')}</p>
          <p className="font-mono">
            {t('report:versionLine', {
              appVersion: reportVersions.appVersion,
              engineVersion: reportVersions.engineVersion,
            })}
          </p>
        </div>

        {pdfError ? (
          <div
            role="alert"
            className="rounded-lg border border-[var(--status-severe)] px-3.5 py-2.5 text-xs text-[var(--status-severe)]"
          >
            {pdfError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
          <Button variant="ghost" size="sm" onClick={closeReportModal}>
            {t('common:patient.cancel')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={
              copiedMarkdown ? (
                <Check className="h-4 w-4 text-[var(--status-clear)]" />
              ) : (
                <Copy className="h-4 w-4" />
              )
            }
            onClick={() => void handleCopyMarkdown()}
          >
            {copiedMarkdown
              ? t('report:copiedMarkdown')
              : t('report:copyMarkdown')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<FileText className="h-4 w-4" />}
            onClick={handleDownloadMarkdown}
          >
            {t('report:downloadMarkdown')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<FileDown className="h-4 w-4" />}
            onClick={() => void handleDownloadPdf()}
            disabled={isGenerating}
          >
            {isGenerating ? t('report:generating') : t('report:downloadPdf')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
