import { jsPDF } from 'jspdf';
import type { TFunction } from 'i18next';
import {
  FINGER_ORDER,
  GAGS_REGION_ORDER,
  VASI_REGION_ORDER,
  calculateEasiRegionSubtotal,
  calculateGagsRegionSubtotal,
  calculatePasiRegionSubtotal,
  calculateSingleNailScore,
  calculateVasiRegionSubtotal,
  computeBaselineDeltaPercent,
  computeSummaryScores,
  evaluateScoradBreakdown,
  evaluateUas7Breakdown,
  evaluateVasiBreakdown,
  getSeverityLevel,
  UAS7_DAY_ORDER,
} from '../scales/calculators';
import type {
  AssessmentDraft,
  ClinicalAssessment,
  EasiRegionKey,
  PasiRegionKey,
  PatientRecord,
  ScaleId,
} from '../scales/types';
import { PATHOLOGY_REGISTRY } from '../pathology/pathologyRegistry';
import { getAssessmentVersions } from './reportVersions';

export interface PdfReportParams {
  assessment: AssessmentDraft | ClinicalAssessment;
  patient: PatientRecord | undefined;
  baseline?: ClinicalAssessment;
  clinician: string;
  license?: string;
  center: string;
  includeBreakdown: boolean;
  t: TFunction<['common', 'scales', 'report']>;
}

const SCALE_RANGES: Record<ScaleId, string> = {
  pasi: '0.0 – 72.0',
  bsa: '0.0% – 100.0%',
  pga: '0 – 4',
  dlqi: '0 – 30',
  napsi: '0 – 80 / 0 – 8',
  abcd_stolz: '1.00 – 8.90',
  seven_point: '0 – 10',
  menzies: '0 – 9',
  three_point: '0 – 3',
  chaos_clues: '0 – 8',
  salt: '0.0% – 100.0%',
  aasc: '0 – 2',
  aa_predictive: '-3 – +2',
  easi: '0.0 – 72.0',
  scorad: '0.0 – 103.0',
  poem: '0 – 28',
  eva_pruritus: '0.0 – 10.0',
  ihs4: '>= 0',
  hurley: 'I – III',
  hs_iga: '0 – 5',
  eva_pain: '0.0 – 10.0',
  uas7: '0 – 42',
  uct: '0 – 16',
  gags: '0 – 44',
  acne_iga: '0 – 4',
  vasi: '0.00 – 100.00',
  ves: '0.0% – 87.5%',
};

export function generateClinicalPdfReport({
  assessment,
  patient,
  baseline,
  clinician,
  license = '',
  center,
  includeBreakdown,
  t,
}: PdfReportParams): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const versions = getAssessmentVersions(assessment);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 36) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Header Accent Line
  doc.setDrawColor(29, 78, 216);
  doc.setLineWidth(0.9);
  doc.line(margin, y - 4, pageWidth - margin, y - 4);

  // Header Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(t('report:title'), margin, y + 3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const pathologyTitle = t(`common:${PATHOLOGY_REGISTRY[assessment.pathology].titleKey}`);
  doc.text(
    `${t('common:app.brand')} · ${pathologyTitle}`,
    margin,
    y + 9
  );

  const generatedDate = new Date().toLocaleDateString();
  doc.text(
    `${t('report:generatedAt')}: ${generatedDate}`,
    pageWidth - margin,
    y + 9,
    { align: 'right' }
  );

  y += 16;

  // Patient & Visit Block
  const lesionLabel = assessment.lesionLabel?.trim() ?? '';
  const patientBoxHeight = lesionLabel ? 34 : 28;
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, patientBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(t('report:patientSection'), margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  const patientName = patient?.fullName || t('common:patient.quickPatientPlaceholder');
  const recordId = patient?.recordId || '—';
  const ageStr =
    patient && patient.age !== null ? `${patient.age} ${t('common:patient.years')}` : '—';
  const treatment = patient?.treatment || '—';

  doc.text(`${t('common:patient.fullName')}: ${patientName}`, margin + 4, y + 12.5);
  doc.text(`${t('common:patient.recordId')}: ${recordId}`, margin + 100, y + 12.5);
  doc.text(`${t('common:patient.visitDate')}: ${assessment.visitDate}`, margin + 4, y + 18.5);
  doc.text(`${t('common:patient.age')}: ${ageStr}`, margin + 100, y + 18.5);
  doc.text(
    `${t('common:patient.treatment')}: ${treatment.slice(0, 72)}`,
    margin + 4,
    y + 24.5
  );

  if (lesionLabel) {
    doc.text(
      `${t('common:lesion.label')}: ${lesionLabel.slice(0, 72)}`,
      margin + 4,
      y + 30.5
    );
  }

  y += patientBoxHeight + 6;

  if (clinician.trim() || license.trim() || center.trim()) {
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    const clinicianLine = [clinician.trim(), license.trim(), center.trim()]
      .filter(Boolean)
      .join(' · ');
    doc.text(clinicianLine, margin, y);
    y += 7;
  }

  // Results Table Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(t('report:resultsSection'), margin, y);
  y += 4;

  const colX = {
    scale: margin,
    score: margin + 42,
    range: margin + 72,
    interp: margin + 108,
    delta: margin + 154,
  };

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(t('report:scaleCol'), colX.scale + 2, y + 5.5);
  doc.text(t('report:scoreCol'), colX.score, y + 5.5);
  doc.text(t('report:rangeCol'), colX.range, y + 5.5);
  doc.text(t('report:interpretationCol'), colX.interp, y + 5.5);
  doc.text(t('report:deltaCol'), colX.delta, y + 5.5);
  y += 8;

  const scores =
    'scores' in assessment ? assessment.scores : computeSummaryScores(assessment);
  const pathologyScales = PATHOLOGY_REGISTRY[assessment.pathology].scales;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  for (const scaleId of pathologyScales) {
    ensureSpace(10);
    const val = scores[scaleId];
    const isEvaluated = val !== null;
    const severity = getSeverityLevel(scaleId, val, assessment);
    const deltaPct =
      baseline && (!('id' in assessment) || baseline.id !== assessment.id)
        ? computeBaselineDeltaPercent(val, baseline.scores[scaleId])
        : null;

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 8.5, pageWidth - margin, y + 8.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(t(`scales:${scaleId}.code`), colX.scale + 2, y + 6);

    doc.setFont('helvetica', 'normal');
    const scoreDisplay = isEvaluated
      ? scaleId === 'bsa' || scaleId === 'salt' || scaleId === 'ves'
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
                  : String(val)
      : '—';
    doc.text(scoreDisplay, colX.score, y + 6);
    doc.setTextColor(100, 116, 139);
    doc.text(
      scaleId === 'napsi' && assessment.napsi.mode === 'target'
        ? '0 – 8'
        : SCALE_RANGES[scaleId],
      colX.range,
      y + 6
    );
    doc.setTextColor(15, 23, 42);
    doc.text(
      isEvaluated ? t(`scales:severity.${severity.key}`) : '—',
      colX.interp,
      y + 6
    );
    doc.setTextColor(71, 85, 105);
    doc.text(
      deltaPct !== null ? `${deltaPct > 0 ? '+' : ''}${deltaPct}%` : '—',
      colX.delta,
      y + 6
    );

    y += 9;
  }

  // Optional Technical Breakdown
  if (includeBreakdown) {
    y += 6;
    ensureSpace(35);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(t('report:breakdownSection'), margin, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);

    if (scores.pasi !== null) {
      ensureSpace(22);
      doc.setFont('helvetica', 'bold');
      doc.text(`PASI (${scores.pasi.toFixed(1)}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const regions: PasiRegionKey[] = ['head', 'upper', 'trunk', 'lower'];
      for (const reg of regions) {
        const r = assessment.pasi[reg];
        const sub = calculatePasiRegionSubtotal(reg, assessment.pasi);
        doc.text(
          `• ${t(`scales:pasi.regions.${reg}`)}: E=${r.erythema}, I=${r.induration}, D=${r.desquamation}, A=${r.area} -> ${sub.toFixed(1)}`,
          margin + 3,
          y
        );
        y += 4.5;
      }
      y += 2;
    }

    if (scores.bsa !== null) {
      ensureSpace(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`BSA (${scores.bsa.toFixed(1)}%):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const bsaLine = `Head ${assessment.bsa.headNeck}% · Ant. Trunk ${assessment.bsa.anteriorTrunk}% · Post. Trunk ${assessment.bsa.posteriorTrunk}% · Upper ${assessment.bsa.upperLimbs}% · Lower ${assessment.bsa.lowerLimbs}% · Genitalia ${assessment.bsa.genitalia}%`;
      const wrappedBsa = doc.splitTextToSize(bsaLine, contentWidth - 4) as string[];
      doc.text(wrappedBsa, margin + 3, y);
      y += wrappedBsa.length * 4.5 + 2;
    }

    if (scores.napsi !== null) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`NAPSI (${scores.napsi}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const nonZeroNails = FINGER_ORDER.map((finger) => {
        const nail = assessment.napsi.nails[finger];
        const s = calculateSingleNailScore(nail.matrix, nail.bed);
        return s.total > 0 ? `${finger}: ${s.total}/8 (M${s.matrixScore}/B${s.bedScore})` : null;
      }).filter(Boolean);
      const napsiText =
        nonZeroNails.length > 0 ? nonZeroNails.join(' · ') : '0/80';
      const wrappedNapsi = doc.splitTextToSize(napsiText, contentWidth - 4) as string[];
      doc.text(wrappedNapsi, margin + 3, y);
      y += wrappedNapsi.length * 4.5 + 2;
    }

    if (scores.abcd_stolz !== null && assessment.abcd_stolz) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`ABCD Stolz (TDS ${scores.abcd_stolz.toFixed(2)}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const colorCount = Object.values(assessment.abcd_stolz.colors).filter(Boolean).length;
      const structCount = Object.values(assessment.abcd_stolz.structures).filter(Boolean).length;
      doc.text(
        `• A=${assessment.abcd_stolz.asymmetry}, B=${assessment.abcd_stolz.border}, C=${colorCount}, D=${structCount}`,
        margin + 3,
        y
      );
      y += 6;
    }

    if (scores.salt !== null && assessment.salt) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`SALT (${scores.salt.toFixed(1)}%):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const saltLine = `${t('scales:salt.shortZones.vertex')} ${assessment.salt.vertex}% · ${t('scales:salt.shortZones.occipital')} ${assessment.salt.occipital}% · ${t('scales:salt.shortZones.rightTemporal')} ${assessment.salt.rightTemporal}% · ${t('scales:salt.shortZones.leftTemporal')} ${assessment.salt.leftTemporal}%`;
      const wrappedSalt = doc.splitTextToSize(saltLine, contentWidth - 4) as string[];
      doc.text(wrappedSalt, margin + 3, y);
      y += wrappedSalt.length * 4.5 + 2;
    }

    if (scores.aasc !== null && assessment.aasc) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`AASc (${t(`scales:aasc.levels.${scores.aasc}`)}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const activeModifiers = (
        Object.keys(assessment.aasc) as Array<keyof typeof assessment.aasc>
      )
        .filter((k) => assessment.aasc[k])
        .map((k) => t(`scales:aasc.modifiers.${k}`));
      const aascText =
        activeModifiers.length > 0
          ? activeModifiers.join(' · ')
          : t('scales:aasc.noUpgradeNote');
      const wrappedAasc = doc.splitTextToSize(aascText, contentWidth - 4) as string[];
      doc.text(wrappedAasc, margin + 3, y);
      y += wrappedAasc.length * 4.5 + 2;
    }

    if (scores.aa_predictive !== null && assessment.aa_predictive) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      const predDisplay =
        scores.aa_predictive > 0
          ? `+${scores.aa_predictive}`
          : String(scores.aa_predictive);
      doc.text(`Predictive Score (${predDisplay}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const activeMarkers = (
        Object.keys(assessment.aa_predictive) as Array<
          keyof typeof assessment.aa_predictive
        >
      )
        .filter((k) => assessment.aa_predictive[k])
        .map((k) => t(`scales:aa_predictive.markers.${k}`));
      const predText =
        activeMarkers.length > 0 ? activeMarkers.join(' · ') : '0';
      const wrappedPred = doc.splitTextToSize(predText, contentWidth - 4) as string[];
      doc.text(wrappedPred, margin + 3, y);
      y += wrappedPred.length * 4.5 + 2;
    }

    if (scores.easi !== null && assessment.easi) {
      ensureSpace(24);
      doc.setFont('helvetica', 'bold');
      doc.text(`EASI (${scores.easi.toFixed(1)}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const easiRegions: EasiRegionKey[] = ['head', 'upper', 'trunk', 'lower'];
      for (const reg of easiRegions) {
        const r = assessment.easi.regions[reg];
        const sub = calculateEasiRegionSubtotal(reg, assessment.easi);
        doc.text(
          `• ${t(`scales:easi.regions.${reg}`)}: E=${r.erythema}, I=${r.induration}, Ex=${r.excoriation}, L=${r.lichenification}, A=${r.area} -> ${sub.toFixed(1)}`,
          margin + 3,
          y
        );
        y += 4.5;
      }
      y += 2;
    }

    if (scores.scorad !== null && assessment.scorad) {
      ensureSpace(14);
      const b = evaluateScoradBreakdown(assessment.scorad);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `SCORAD (${scores.scorad.toFixed(1)} · Obj ${b.objectiveScore.toFixed(1)}):`,
        margin,
        y
      );
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const scoradLine = `A=${b.extentA.toFixed(1)}% (A/5=${(b.extentA / 5).toFixed(1)}) · B=${b.intensityB}/18 (7B/2=${((7 * b.intensityB) / 2).toFixed(1)}) · C=${b.subjectiveC.toFixed(1)}/20`;
      const wrappedScorad = doc.splitTextToSize(scoradLine, contentWidth - 4) as string[];
      doc.text(wrappedScorad, margin + 3, y);
      y += wrappedScorad.length * 4.5 + 2;
    }

    if (scores.poem !== null && assessment.poem) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`POEM (${scores.poem}/28):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const p = assessment.poem;
      const poemLine = `Itch=${p.itch} · Sleep=${p.sleep} · Bleeding=${p.bleeding} · Weeping=${p.weeping} · Cracking=${p.cracking} · Flaking=${p.flaking} · Dryness=${p.dryness}`;
      const wrappedPoem = doc.splitTextToSize(poemLine, contentWidth - 4) as string[];
      doc.text(wrappedPoem, margin + 3, y);
      y += wrappedPoem.length * 4.5 + 2;
    }

    if (scores.ihs4 !== null && assessment.ihs4) {
      ensureSpace(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`IHS4 (${scores.ihs4}):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const ihs4Line = `${t('scales:ihs4.nodules')}: ${assessment.ihs4.nodules} (×1) · ${t('scales:ihs4.abscesses')}: ${assessment.ihs4.abscesses} (×2) · ${t('scales:ihs4.drainingTunnels')}: ${assessment.ihs4.drainingTunnels} (×4)`;
      const wrappedIhs4 = doc.splitTextToSize(ihs4Line, contentWidth - 4) as string[];
      doc.text(wrappedIhs4, margin + 3, y);
      y += wrappedIhs4.length * 4.5 + 2;
    }

    if (scores.uas7 !== null && assessment.uas7) {
      ensureSpace(16);
      const u = evaluateUas7Breakdown(assessment.uas7);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `UAS7 (${u.totalScore}/42 · W=${u.whealsTotal}/21 · P=${u.itchTotal}/21):`,
        margin,
        y
      );
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const dayParts = UAS7_DAY_ORDER.map((d, i) => {
        const s = assessment.uas7[d];
        return `D${i + 1}=${s.wheals + s.itch}(W${s.wheals}/P${s.itch})`;
      }).join(' · ');
      const wrappedUas = doc.splitTextToSize(dayParts, contentWidth - 4) as string[];
      doc.text(wrappedUas, margin + 3, y);
      y += wrappedUas.length * 4.5 + 2;
    }

    if (scores.uct !== null && assessment.uct) {
      ensureSpace(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`UCT (${scores.uct}/16):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const u = assessment.uct;
      doc.text(
        `Q1=${u.q1} · Q2=${u.q2} · Q3=${u.q3} · Q4=${u.q4}`,
        margin + 3,
        y
      );
      y += 6;
    }

    if (scores.gags !== null && assessment.gags) {
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.text(`GAGS (${scores.gags}/44):`, margin, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const gagsLine = GAGS_REGION_ORDER.map((reg) => {
        const sub = calculateGagsRegionSubtotal(reg, assessment.gags);
        return `${t(`scales:gags.regions.${reg}`)}: ${assessment.gags[reg]} -> ${sub}`;
      }).join(' · ');
      const wrappedGags = doc.splitTextToSize(gagsLine, contentWidth - 4) as string[];
      doc.text(wrappedGags, margin + 3, y);
      y += wrappedGags.length * 4.5 + 2;
    }

    if (scores.vasi !== null && assessment.vasi) {
      ensureSpace(16);
      const vasiEval = evaluateVasiBreakdown(assessment.vasi);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `VASI (T-VASI ${vasiEval.totalScore.toFixed(2)} · F-VASI ${vasiEval.facialScore.toFixed(2)}):`,
        margin,
        y
      );
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      const vasiParts = VASI_REGION_ORDER.map((reg) => {
        const entry = assessment.vasi[reg];
        const sub = calculateVasiRegionSubtotal(reg, assessment.vasi);
        return `${t(`scales:vasi.regions.${reg}`)}: ${entry.handUnits.toFixed(1)}u × ${entry.depigmentation}% = ${sub.toFixed(2)}`;
      }).join(' · ');
      const wrappedVasi = doc.splitTextToSize(vasiParts, contentWidth - 4) as string[];
      doc.text(wrappedVasi, margin + 3, y);
      y += wrappedVasi.length * 4.5 + 2;
    }
  }

  // Clinical Notes
  if (assessment.notes.trim()) {
    y += 5;
    ensureSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(t('report:notesSection'), margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(assessment.notes.trim(), contentWidth) as string[];
    doc.text(lines, margin, y);
  }

  // Footer on every page: clinical disclaimer, traceability and pagination.
  const versionLine = t('report:versionLine', {
    appVersion: versions.appVersion,
    engineVersion: versions.engineVersion,
  });
  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 30, pageWidth - margin, pageHeight - 30);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    const disclaimerLines = doc.splitTextToSize(
      t('report:disclaimer'),
      contentWidth
    ) as string[];
    doc.text(disclaimerLines, margin, pageHeight - 26);

    doc.setFontSize(6.8);
    doc.text(t('report:footerNote'), margin, pageHeight - 18);
    doc.text(versionLine, margin, pageHeight - 11);
    doc.text(`${page} / ${totalPages}`, pageWidth - margin, pageHeight - 11, {
      align: 'right',
    });
  }

  const safeName = patientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');
  doc.save(`CliniDerm_${safeName || 'patient'}_${assessment.visitDate}.pdf`);
}
