import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, FileDown, FileSpreadsheet, MapPin, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { cn } from '../../lib/cn';
import {
  selectAssessments,
  selectPatients,
  selectSelectedPatientId,
  useAppStore,
} from '../../store';
import { PATHOLOGY_REGISTRY } from '../pathology/pathologyRegistry';
import { downloadClinicalCsvExport } from '../reports/csvGenerator';
import { computeBaselineDeltaPercent } from '../scales/calculators';
import { lesionIdentityKey } from '../scales/lesionNumbering';
import type { PathologyId } from '../scales/types';
import { PatientSelectorBar } from './PatientSelectorBar';

export function VisitHistoryPanel() {
  const { t, i18n } = useTranslation(['common', 'scales']);
  const patients = useAppStore(selectPatients);
  const assessments = useAppStore(selectAssessments);
  const selectedPatientId = useAppStore(selectSelectedPatientId);

  const loadAssessmentIntoDraft = useAppStore((s) => s.loadAssessmentIntoDraft);
  const deleteAssessment = useAppStore((s) => s.deleteAssessment);
  const openReportModal = useAppStore((s) => s.openReportModal);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const openPatientModal = useAppStore((s) => s.openPatientModal);
  const showToast = useAppStore((s) => s.showToast);

  const [pathologyFilter, setPathologyFilter] = useState<'all' | PathologyId>('all');
  const [lesionFilter, setLesionFilter] = useState<string>('all');

  useEffect(() => {
    setPathologyFilter('all');
    setLesionFilter('all');
  }, [selectedPatientId]);

  const selectedPatient = selectedPatientId
    ? patients.find((p) => p.id === selectedPatientId)
    : undefined;

  const basePatientVisits = useMemo(
    () =>
      assessments
        .filter((a) => (selectedPatientId ? a.patientId === selectedPatientId : true))
        .sort((a, b) => b.visitDate.localeCompare(a.visitDate)),
    [assessments, selectedPatientId]
  );

  const pathologyOptions = useMemo(() => {
    const counts = new Map<PathologyId, number>();
    for (const v of basePatientVisits) {
      counts.set(v.pathology, (counts.get(v.pathology) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({
        id,
        count,
        label: t(`common:${PATHOLOGY_REGISTRY[id].shortTitleKey}`),
      }))
      .sort((a, b) =>
        a.label.localeCompare(b.label, i18n.language, { sensitivity: 'base' })
      );
  }, [basePatientVisits, t, i18n.language]);

  const lesionOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const v of basePatientVisits) {
      if (v.pathology !== 'dermoscopy') continue;
      const trimmed = (v.lesionLabel ?? '').trim();
      if (!trimmed) continue;
      const key = lesionIdentityKey(v);
      if (!seen.has(key)) seen.set(key, trimmed);
    }
    return Array.from(seen.entries());
  }, [basePatientVisits]);

  const patientVisits = useMemo(() => {
    return basePatientVisits.filter((v) => {
      if (pathologyFilter !== 'all' && v.pathology !== pathologyFilter) {
        return false;
      }
      if (
        lesionFilter !== 'all' &&
        (v.pathology !== 'dermoscopy' ||
          lesionIdentityKey(v) !== lesionFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [basePatientVisits, pathologyFilter, lesionFilter]);

  const handleExportCsv = () => {
    downloadClinicalCsvExport({
      assessments: patientVisits,
      patients,
      selectedPatient,
      t,
    });
    showToast('history.csvExported');
    window.setTimeout(() => showToast(null), 2600);
  };

  const getBaselineKey = (visit: (typeof patientVisits)[number]) => {
    const lesionKey =
      visit.pathology === 'dermoscopy' && visit.lesionLabel?.trim()
        ? `_${lesionIdentityKey(visit)}`
        : '';
    return `${visit.patientId}_${visit.pathology}${lesionKey}`;
  };

  const earliestByPathology = new Map<string, (typeof patientVisits)[number]>();
  for (const visit of [...patientVisits].reverse()) {
    const key = getBaselineKey(visit);
    if (!earliestByPathology.has(key)) {
      earliestByPathology.set(key, visit);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PatientSelectorBar />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            {t('common:history.title')}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {t('common:history.subtitle')}
          </p>
        </div>
        {basePatientVisits.length > 0 ? (
          <div className="flex flex-wrap items-end gap-2.5">
            {pathologyOptions.length > 1 ? (
              <div className="w-48">
                <Select
                  label={t('common:history.filterPathology')}
                  value={pathologyFilter}
                  options={[
                    { value: 'all', label: t('common:history.allPathologies') },
                    ...pathologyOptions.map((opt) => ({
                      value: opt.id,
                      label: `${opt.label} (${opt.count})`,
                    })),
                  ]}
                  onChange={(e) => {
                    const next = e.target.value as 'all' | PathologyId;
                    setPathologyFilter(next);
                    if (next !== 'all' && next !== 'dermoscopy') {
                      setLesionFilter('all');
                    }
                  }}
                />
              </div>
            ) : null}
            {lesionOptions.length > 0 &&
            (pathologyFilter === 'all' || pathologyFilter === 'dermoscopy') ? (
              <div className="w-48">
                <Select
                  label={t('common:lesion.filterLabel')}
                  value={lesionFilter}
                  options={[
                    { value: 'all', label: t('common:lesion.allFilter') },
                    ...lesionOptions.map(([key, label]) => ({
                      value: key,
                      label,
                    })),
                  ]}
                  onChange={(e) => setLesionFilter(e.target.value)}
                />
              </div>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={handleExportCsv}
              disabled={patientVisits.length === 0}
            >
              {t('common:history.exportCsv')}
            </Button>
          </div>
        ) : null}
      </div>

      {patients.length === 0 ? (
        <Card padding="lg" className="text-center">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {t('common:patient.noPatients')}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-muted)]">
            {t('common:patient.noPatientsDesc')}
          </p>
          <div className="mt-5 flex justify-center">
            <Button variant="primary" onClick={() => openPatientModal(null)}>
              {t('common:patient.createFirst')}
            </Button>
          </div>
        </Card>
      ) : patientVisits.length === 0 ? (
        <Card padding="lg" className="text-center">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {t('common:history.emptyTitle')}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-muted)]">
            {t('common:history.emptyDesc')}
          </p>
          <div className="mt-5 flex justify-center gap-2">
            {basePatientVisits.length > 0 ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setPathologyFilter('all');
                  setLesionFilter('all');
                }}
              >
                {t('common:history.clearFilters')}
              </Button>
            ) : (
              <Button variant="primary" onClick={() => setActiveView('workspace')}>
                {t('common:history.goToWorkspace')}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          {/* Mobile-First Stacked Visit Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {patientVisits.map((visit) => {
              const pathology = PATHOLOGY_REGISTRY[visit.pathology];
              const baseline = earliestByPathology.get(getBaselineKey(visit));
              const pasiDelta =
                baseline && baseline.id !== visit.id
                  ? computeBaselineDeltaPercent(
                      visit.scores.pasi,
                      baseline.scores.pasi
                    )
                  : null;

              return (
                <Card key={visit.id} padding="md" className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-2.5">
                    <div>
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                        {visit.visitDate}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {t(`common:${pathology.shortTitleKey}`)}
                      </div>
                      {visit.lesionLabel?.trim() ? (
                        <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{visit.lesionLabel.trim()}</span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
                    {pathology.scales.map((scaleId) => {
                      const raw = visit.scores[scaleId];
                      const formatted =
                        raw === null
                          ? '—'
                          : scaleId === 'pasi' ||
                              scaleId === 'easi' ||
                              scaleId === 'scorad' ||
                              scaleId === 'eva_pain' ||
                              scaleId === 'eva_pruritus'
                            ? raw.toFixed(1)
                            : scaleId === 'bsa' || scaleId === 'salt' || scaleId === 'ves'
                              ? `${raw.toFixed(1)}%`
                              : scaleId === 'abcd_stolz' || scaleId === 'vasi'
                                ? raw.toFixed(2)
                                : scaleId === 'aasc'
                                  ? t(`scales:aasc.levels.${raw}`)
                                  : scaleId === 'hurley'
                                    ? t(`scales:hurley.stages.${raw}.short`)
                                    : scaleId === 'aa_predictive' && raw > 0
                                      ? `+${raw}`
                                      : String(raw);
                      return (
                        <div
                          key={scaleId}
                          className="rounded-md bg-[var(--surface-subtle)] px-1.5 py-2"
                        >
                          <div className="text-[10px] font-medium text-[var(--text-muted)] truncate">
                            {t(`scales:${scaleId}.code`)}
                          </div>
                          <div className="mt-0.5 font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                            {formatted}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {pasiDelta !== null ? (
                    <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                      PASI: {pasiDelta > 0 ? `+${pasiDelta}%` : `${pasiDelta}%`}
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                        onClick={() => loadAssessmentIntoDraft(visit.id)}
                      >
                        {t('common:history.loadInEditor')}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<FileDown className="h-3.5 w-3.5" />}
                        onClick={() => openReportModal(visit.id)}
                      >
                        {t('common:history.exportVisit')}
                      </Button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteAssessment(visit.id)}
                      aria-label={t('common:patient.delete')}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--status-severe)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Desktop High-Density Table */}
          <Card padding="none" className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--text-muted)]">
                  <th className="px-4 py-3 whitespace-nowrap">{t('common:history.date')}</th>
                  <th className="px-4 py-3 whitespace-nowrap">
                    {t('common:history.pathology')}
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap">
                    {t('scales:summary.evaluatedScales')}
                  </th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">
                    {t('common:history.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {patientVisits.map((visit) => {
                  const pathology = PATHOLOGY_REGISTRY[visit.pathology];
                  const baseline = earliestByPathology.get(getBaselineKey(visit));
                  const pasiDelta =
                    baseline && baseline.id !== visit.id
                      ? computeBaselineDeltaPercent(
                          visit.scores.pasi,
                          baseline.scores.pasi
                        )
                      : null;

                  return (
                    <tr
                      key={visit.id}
                      className="transition-colors hover:bg-[var(--surface-subtle)]/50"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium text-[var(--text-primary)] whitespace-nowrap tabular-nums">
                        {visit.visitDate}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        <div>{t(`common:${pathology.shortTitleKey}`)}</div>
                        {visit.lesionLabel?.trim() ? (
                          <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]">
                            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{visit.lesionLabel.trim()}</span>
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tabular-nums">
                          {pathology.scales.map((scaleId) => {
                            const raw = visit.scores[scaleId];
                            const formatted =
                              raw === null
                                ? '—'
                                : scaleId === 'pasi' ||
                                    scaleId === 'easi' ||
                                    scaleId === 'scorad' ||
                                    scaleId === 'eva_pain' ||
                                    scaleId === 'eva_pruritus'
                                  ? raw.toFixed(1)
                                  : scaleId === 'bsa' || scaleId === 'salt' || scaleId === 'ves'
                                    ? `${raw.toFixed(1)}%`
                                    : scaleId === 'abcd_stolz' || scaleId === 'vasi'
                                      ? raw.toFixed(2)
                                      : scaleId === 'aasc'
                                        ? t(`scales:aasc.levels.${raw}`)
                                        : scaleId === 'hurley'
                                          ? t(`scales:hurley.stages.${raw}.short`)
                                          : scaleId === 'aa_predictive' && raw > 0
                                            ? `+${raw}`
                                            : String(raw);
                            return (
                              <span key={scaleId} className="inline-flex items-baseline gap-1.5">
                                <span className="text-[11px] text-[var(--text-muted)]">
                                  {t(`scales:${scaleId}.code`)}:
                                </span>
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {formatted}
                                </span>
                              </span>
                            );
                          })}
                          {pasiDelta !== null ? (
                            <span
                              className={cn(
                                'text-[11px]',
                                pasiDelta <= -75
                                  ? 'text-[var(--status-clear)]'
                                  : 'text-[var(--text-muted)]'
                              )}
                            >
                              ({pasiDelta > 0 ? `+${pasiDelta}%` : `${pasiDelta}%`})
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                            onClick={() => loadAssessmentIntoDraft(visit.id)}
                          >
                            {t('common:history.loadInEditor')}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<FileDown className="h-3.5 w-3.5" />}
                            onClick={() => openReportModal(visit.id)}
                          >
                            {t('common:history.exportVisit')}
                          </Button>
                          <button
                            type="button"
                            onClick={() => void deleteAssessment(visit.id)}
                            aria-label={t('common:patient.delete')}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--status-severe)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
