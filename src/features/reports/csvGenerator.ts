import type { TFunction } from 'i18next';
import { PATHOLOGY_REGISTRY } from '../pathology/pathologyRegistry';
import type { ClinicalAssessment, PatientRecord, ScaleId } from '../scales/types';

export interface CsvExportParams {
  assessments: ClinicalAssessment[];
  patients: PatientRecord[];
  selectedPatient?: PatientRecord;
  t: TFunction<['common', 'scales']>;
}

const CSV_SCALE_COLUMNS: ScaleId[] = [
  'pasi',
  'bsa',
  'pga',
  'dlqi',
  'napsi',
  'easi',
  'scorad',
  'poem',
  'eva_pruritus',
  'salt',
  'aasc',
  'aa_predictive',
  'ihs4',
  'hurley',
  'hs_iga',
  'eva_pain',
  'uas7',
  'uct',
  'gags',
  'acne_iga',
  'vasi',
  'ves',
  'abcd_stolz',
  'seven_point',
  'menzies',
  'three_point',
  'chaos_clues',
];

function sanitizeCsvTextCell(raw: string): string {
  const trimmed = raw.replace(/\r?\n/g, ' ');
  // Guard against spreadsheet formula injection on user-entered text fields
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);
  const needsQuotes = /[",\n\r;]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

function formatCsvScoreCell(
  scaleId: ScaleId,
  raw: number | null,
  t: TFunction<['common', 'scales']>
): string | number {
  if (raw === null) return '';
  if (
    scaleId === 'pasi' ||
    scaleId === 'bsa' ||
    scaleId === 'easi' ||
    scaleId === 'scorad' ||
    scaleId === 'salt' ||
    scaleId === 'ves' ||
    scaleId === 'eva_pain' ||
    scaleId === 'eva_pruritus'
  ) {
    return Number(raw.toFixed(1));
  }
  if (scaleId === 'abcd_stolz' || scaleId === 'vasi') {
    return Number(raw.toFixed(2));
  }
  if (scaleId === 'aasc') {
    return t(`scales:aasc.levels.${raw}`);
  }
  if (scaleId === 'hurley') {
    return t(`scales:hurley.stages.${raw}.short`);
  }
  return raw;
}

export function buildClinicalCsvString({
  assessments,
  patients,
  t,
}: CsvExportParams): string {
  const patientMap = new Map<string, PatientRecord>();
  for (const p of patients) {
    patientMap.set(p.id, p);
  }

  const headers = [
    t('common:history.date'),
    t('common:patient.fullName'),
    t('common:patient.recordId'),
    t('common:patient.age'),
    t('common:patient.sex'),
    t('common:patient.treatment'),
    t('common:history.pathology'),
    t('common:lesion.label'),
    ...CSV_SCALE_COLUMNS.map((scaleId) => {
      const code = t(`scales:${scaleId}.code`);
      return scaleId === 'bsa' || scaleId === 'salt' || scaleId === 'ves'
        ? `${code} (%)`
        : code;
    }),
    t('common:history.notes'),
  ];

  const sortedVisits = [...assessments].sort((a, b) => {
    const pA = patientMap.get(a.patientId)?.fullName ?? '';
    const pB = patientMap.get(b.patientId)?.fullName ?? '';
    const byName = pA.localeCompare(pB);
    if (byName !== 0) return byName;
    return a.visitDate.localeCompare(b.visitDate);
  });

  const rows: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const visit of sortedVisits) {
    const patient = patientMap.get(visit.patientId);
    const pathologyDef = PATHOLOGY_REGISTRY[visit.pathology];
    const sexLabel = patient
      ? t(`common:patient.sex${patient.sex}`)
      : '';

    const cells: Array<string | number> = [
      visit.visitDate,
      sanitizeCsvTextCell(
        patient?.fullName || t('common:patient.quickPatientPlaceholder')
      ),
      sanitizeCsvTextCell(patient?.recordId ?? ''),
      patient?.age ?? '',
      sexLabel,
      sanitizeCsvTextCell(patient?.treatment ?? ''),
      t(`common:${pathologyDef.shortTitleKey}`),
      sanitizeCsvTextCell(visit.lesionLabel ?? ''),
      ...CSV_SCALE_COLUMNS.map((scaleId) =>
        formatCsvScoreCell(scaleId, visit.scores[scaleId], t)
      ),
      sanitizeCsvTextCell(visit.notes),
    ];

    rows.push(cells.map(escapeCsvCell).join(','));
  }

  // UTF-8 BOM ensures Excel opens Spanish/accented characters cleanly
  return `\uFEFF${rows.join('\r\n')}`;
}

export function downloadClinicalCsvExport(params: CsvExportParams): void {
  const csvContent = buildClinicalCsvString(params);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safePatient = params.selectedPatient?.fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');

  const filename = safePatient
    ? `CliniDerm_${safePatient}_${dateStamp}.csv`
    : `CliniDerm_historial_${dateStamp}.csv`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
