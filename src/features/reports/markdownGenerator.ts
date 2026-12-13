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

export interface MarkdownReportParams {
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

function formatScoreDisplay(
  scaleId: ScaleId,
  val: number | null,
  t: TFunction<['common', 'scales', 'report']>
): string {
  if (val === null) return '—';
  if (scaleId === 'bsa' || scaleId === 'salt' || scaleId === 'ves') {
    return `${val.toFixed(1)}%`;
  }
  if (
    scaleId === 'pasi' ||
    scaleId === 'easi' ||
    scaleId === 'scorad' ||
    scaleId === 'eva_pain' ||
    scaleId === 'eva_pruritus'
  ) {
    return val.toFixed(1);
  }
  if (scaleId === 'abcd_stolz' || scaleId === 'vasi') return val.toFixed(2);
  if (scaleId === 'aasc') return t(`scales:aasc.levels.${val}`);
  if (scaleId === 'hurley') return t(`scales:hurley.stages.${val}.short`);
  if (scaleId === 'aa_predictive' && val > 0) return `+${val}`;
  return String(val);
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function generateClinicalMarkdownString({
  assessment,
  patient,
  baseline,
  clinician,
  license = '',
  center,
  includeBreakdown,
  t,
}: MarkdownReportParams): string {
  const lines: string[] = [];
  const pathologyTitle = t(`common:${PATHOLOGY_REGISTRY[assessment.pathology].titleKey}`);
  const generatedDate = new Date().toLocaleDateString();
  const versions = getAssessmentVersions(assessment);
  const versionLine = t('report:versionLine', {
    appVersion: versions.appVersion,
    engineVersion: versions.engineVersion,
  });

  lines.push(`# ${t('report:title')}`);
  lines.push('');
  lines.push(`**${t('common:app.brand')}** · ${pathologyTitle}  `);
  lines.push(`${t('report:generatedAt')}: ${generatedDate}  `);
  lines.push(versionLine);

  if (clinician.trim() || license.trim() || center.trim()) {
    const clinicianLine = [clinician.trim(), license.trim(), center.trim()]
      .filter(Boolean)
      .join(' · ');
    lines.push(`  \n${clinicianLine}`);
  }

  lines.push('');
  lines.push(`## ${t('report:patientSection')}`);
  lines.push('');

  const patientName = patient?.fullName || t('common:patient.quickPatientPlaceholder');
  const recordId = patient?.recordId || '—';
  const ageStr =
    patient && patient.age !== null ? `${patient.age} ${t('common:patient.years')}` : '—';
  const treatment = patient?.treatment || '—';

  lines.push(`- **${t('common:patient.fullName')}:** ${patientName}`);
  lines.push(`- **${t('common:patient.recordId')}:** ${recordId}`);
  lines.push(`- **${t('common:patient.visitDate')}:** ${assessment.visitDate}`);
  lines.push(`- **${t('common:patient.age')}:** ${ageStr}`);
  lines.push(`- **${t('common:patient.treatment')}:** ${treatment}`);
  if (assessment.lesionLabel?.trim()) {
    lines.push(`- **${t('common:lesion.label')}:** ${assessment.lesionLabel.trim()}`);
  }

  lines.push('');
  lines.push(`## ${t('report:resultsSection')}`);
  lines.push('');
  lines.push(
    `| ${escapeCell(t('report:scaleCol'))} | ${escapeCell(t('report:scoreCol'))} | ${escapeCell(t('report:rangeCol'))} | ${escapeCell(t('report:interpretationCol'))} | ${escapeCell(t('report:deltaCol'))} |`
  );
  lines.push('| :--- | :--- | :--- | :--- | :--- |');

  const scores =
    'scores' in assessment ? assessment.scores : computeSummaryScores(assessment);
  const pathologyScales = PATHOLOGY_REGISTRY[assessment.pathology].scales;

  for (const scaleId of pathologyScales) {
    const val = scores[scaleId];
    const isEvaluated = val !== null;
    const severity = getSeverityLevel(scaleId, val, assessment);
    const deltaPct =
      baseline && (!('id' in assessment) || baseline.id !== assessment.id)
        ? computeBaselineDeltaPercent(val, baseline.scores[scaleId])
        : null;

    const code = t(`scales:${scaleId}.code`);
    const scoreDisplay = formatScoreDisplay(scaleId, val, t);
    const rangeDisplay =
      scaleId === 'napsi' && assessment.napsi.mode === 'target'
        ? '0 – 8'
        : SCALE_RANGES[scaleId];
    const interpDisplay = isEvaluated ? t(`scales:severity.${severity.key}`) : '—';
    const deltaDisplay =
      deltaPct !== null ? `${deltaPct > 0 ? '+' : ''}${deltaPct}%` : '—';

    lines.push(
      `| ${escapeCell(code)} | ${escapeCell(scoreDisplay)} | ${escapeCell(rangeDisplay)} | ${escapeCell(interpDisplay)} | ${escapeCell(deltaDisplay)} |`
    );
  }

  if (includeBreakdown) {
    const breakdownLines: string[] = [];

    if (scores.pasi !== null) {
      breakdownLines.push(`### PASI (${scores.pasi.toFixed(1)})`);
      const regions: PasiRegionKey[] = ['head', 'upper', 'trunk', 'lower'];
      for (const reg of regions) {
        const r = assessment.pasi[reg];
        const sub = calculatePasiRegionSubtotal(reg, assessment.pasi);
        breakdownLines.push(
          `- **${t(`scales:pasi.regions.${reg}`)}:** E=${r.erythema}, I=${r.induration}, D=${r.desquamation}, A=${r.area} → ${sub.toFixed(1)}`
        );
      }
      breakdownLines.push('');
    }

    if (scores.bsa !== null) {
      breakdownLines.push(`### BSA (${scores.bsa.toFixed(1)}%)`);
      breakdownLines.push(
        `- ${t('scales:bsa.regions.headNeck')}: ${assessment.bsa.headNeck}% · ${t('scales:bsa.regions.anteriorTrunk')}: ${assessment.bsa.anteriorTrunk}% · ${t('scales:bsa.regions.posteriorTrunk')}: ${assessment.bsa.posteriorTrunk}% · ${t('scales:bsa.regions.upperLimbs')}: ${assessment.bsa.upperLimbs}% · ${t('scales:bsa.regions.lowerLimbs')}: ${assessment.bsa.lowerLimbs}% · ${t('scales:bsa.regions.genitalia')}: ${assessment.bsa.genitalia}%`
      );
      breakdownLines.push('');
    }

    if (scores.napsi !== null) {
      breakdownLines.push(`### NAPSI (${scores.napsi})`);
      const nonZeroNails = FINGER_ORDER.map((finger) => {
        const nail = assessment.napsi.nails[finger];
        const s = calculateSingleNailScore(nail.matrix, nail.bed);
        return s.total > 0 ? `${finger}: ${s.total}/8 (M${s.matrixScore}/B${s.bedScore})` : null;
      }).filter(Boolean);
      breakdownLines.push(`- ${nonZeroNails.length > 0 ? nonZeroNails.join(' · ') : '0/80'}`);
      breakdownLines.push('');
    }

    if (scores.abcd_stolz !== null && assessment.abcd_stolz) {
      const colorCount = Object.values(assessment.abcd_stolz.colors).filter(Boolean).length;
      const structCount = Object.values(assessment.abcd_stolz.structures).filter(Boolean).length;
      breakdownLines.push(`### ABCD Stolz (TDS ${scores.abcd_stolz.toFixed(2)})`);
      breakdownLines.push(
        `- A=${assessment.abcd_stolz.asymmetry}, B=${assessment.abcd_stolz.border}, C=${colorCount}, D=${structCount}`
      );
      breakdownLines.push('');
    }

    if (scores.salt !== null && assessment.salt) {
      breakdownLines.push(`### SALT (${scores.salt.toFixed(1)}%)`);
      breakdownLines.push(
        `- ${t('scales:salt.shortZones.vertex')}: ${assessment.salt.vertex}% · ${t('scales:salt.shortZones.occipital')}: ${assessment.salt.occipital}% · ${t('scales:salt.shortZones.rightTemporal')}: ${assessment.salt.rightTemporal}% · ${t('scales:salt.shortZones.leftTemporal')}: ${assessment.salt.leftTemporal}%`
      );
      breakdownLines.push('');
    }

    if (scores.aasc !== null && assessment.aasc) {
      const activeModifiers = (
        Object.keys(assessment.aasc) as Array<keyof typeof assessment.aasc>
      )
        .filter((k) => assessment.aasc[k])
        .map((k) => t(`scales:aasc.modifiers.${k}`));
      breakdownLines.push(`### AASc (${t(`scales:aasc.levels.${scores.aasc}`)})`);
      breakdownLines.push(
        `- ${activeModifiers.length > 0 ? activeModifiers.join(' · ') : t('scales:aasc.noUpgradeNote')}`
      );
      breakdownLines.push('');
    }

    if (scores.aa_predictive !== null && assessment.aa_predictive) {
      const predDisplay =
        scores.aa_predictive > 0
          ? `+${scores.aa_predictive}`
          : String(scores.aa_predictive);
      const activeMarkers = (
        Object.keys(assessment.aa_predictive) as Array<
          keyof typeof assessment.aa_predictive
        >
      )
        .filter((k) => assessment.aa_predictive[k])
        .map((k) => t(`scales:aa_predictive.markers.${k}`));
      breakdownLines.push(`### Predictive Score (${predDisplay})`);
      breakdownLines.push(`- ${activeMarkers.length > 0 ? activeMarkers.join(' · ') : '0'}`);
      breakdownLines.push('');
    }

    if (scores.easi !== null && assessment.easi) {
      breakdownLines.push(`### EASI (${scores.easi.toFixed(1)})`);
      const easiRegions: EasiRegionKey[] = ['head', 'upper', 'trunk', 'lower'];
      for (const reg of easiRegions) {
        const r = assessment.easi.regions[reg];
        const sub = calculateEasiRegionSubtotal(reg, assessment.easi);
        breakdownLines.push(
          `- **${t(`scales:easi.regions.${reg}`)}:** E=${r.erythema}, I=${r.induration}, Ex=${r.excoriation}, L=${r.lichenification}, A=${r.area} → ${sub.toFixed(1)}`
        );
      }
      breakdownLines.push('');
    }

    if (scores.scorad !== null && assessment.scorad) {
      const b = evaluateScoradBreakdown(assessment.scorad);
      breakdownLines.push(
        `### SCORAD (${scores.scorad.toFixed(1)} · Obj ${b.objectiveScore.toFixed(1)})`
      );
      breakdownLines.push(
        `- A=${b.extentA.toFixed(1)}% (A/5=${(b.extentA / 5).toFixed(1)}) · B=${b.intensityB}/18 (7B/2=${((7 * b.intensityB) / 2).toFixed(1)}) · C=${b.subjectiveC.toFixed(1)}/20`
      );
      breakdownLines.push('');
    }

    if (scores.poem !== null && assessment.poem) {
      const p = assessment.poem;
      breakdownLines.push(`### POEM (${scores.poem}/28)`);
      breakdownLines.push(
        `- ${t('scales:poem.questions.itch')}: ${p.itch} · ${t('scales:poem.questions.sleep')}: ${p.sleep} · ${t('scales:poem.questions.bleeding')}: ${p.bleeding} · ${t('scales:poem.questions.weeping')}: ${p.weeping} · ${t('scales:poem.questions.cracking')}: ${p.cracking} · ${t('scales:poem.questions.flaking')}: ${p.flaking} · ${t('scales:poem.questions.dryness')}: ${p.dryness}`
      );
      breakdownLines.push('');
    }

    if (scores.ihs4 !== null && assessment.ihs4) {
      breakdownLines.push(`### IHS4 (${scores.ihs4})`);
      breakdownLines.push(
        `- ${t('scales:ihs4.nodules')}: ${assessment.ihs4.nodules} (×1) · ${t('scales:ihs4.abscesses')}: ${assessment.ihs4.abscesses} (×2) · ${t('scales:ihs4.drainingTunnels')}: ${assessment.ihs4.drainingTunnels} (×4)`
      );
      breakdownLines.push('');
    }

    if (scores.uas7 !== null && assessment.uas7) {
      const u = evaluateUas7Breakdown(assessment.uas7);
      breakdownLines.push(
        `### UAS7 (${u.totalScore}/42 · ${t('scales:uas7.whealsSubtotal', { value: u.whealsTotal })} · ${t('scales:uas7.itchSubtotal', { value: u.itchTotal })})`
      );
      const daySummary = UAS7_DAY_ORDER.map((day) => {
        const s = assessment.uas7[day];
        return `${t(`scales:uas7.days.${day}`)}: ${s.wheals + s.itch}/6 (${s.wheals}+${s.itch})`;
      }).join(' · ');
      breakdownLines.push(`- ${daySummary}`);
      breakdownLines.push('');
    }

    if (scores.uct !== null && assessment.uct) {
      const u = assessment.uct;
      breakdownLines.push(`### UCT (${scores.uct}/16)`);
      breakdownLines.push(`- Q1=${u.q1} · Q2=${u.q2} · Q3=${u.q3} · Q4=${u.q4}`);
      breakdownLines.push('');
    }

    if (scores.gags !== null && assessment.gags) {
      breakdownLines.push(`### GAGS (${scores.gags}/44)`);
      const gagsSummary = GAGS_REGION_ORDER.map((reg) => {
        const sub = calculateGagsRegionSubtotal(reg, assessment.gags);
        return `${t(`scales:gags.regions.${reg}`)}: ${assessment.gags[reg]} → ${sub}`;
      }).join(' · ');
      breakdownLines.push(`- ${gagsSummary}`);
      breakdownLines.push('');
    }

    if (scores.vasi !== null && assessment.vasi) {
      const vasiEval = evaluateVasiBreakdown(assessment.vasi);
      breakdownLines.push(
        `### VASI (T-VASI ${vasiEval.totalScore.toFixed(2)} · F-VASI ${vasiEval.facialScore.toFixed(2)})`
      );
      const vasiSummary = VASI_REGION_ORDER.map((reg) => {
        const entry = assessment.vasi[reg];
        const sub = calculateVasiRegionSubtotal(reg, assessment.vasi);
        return `${t(`scales:vasi.regions.${reg}`)}: ${entry.handUnits.toFixed(1)}u × ${entry.depigmentation}% = ${sub.toFixed(2)}`;
      }).join(' · ');
      breakdownLines.push(`- ${vasiSummary}`);
      breakdownLines.push('');
    }

    if (breakdownLines.length > 0) {
      lines.push('');
      lines.push(`## ${t('report:breakdownSection')}`);
      lines.push('');
      lines.push(...breakdownLines);
    }
  }

  if (assessment.notes.trim()) {
    lines.push('');
    lines.push(`## ${t('report:notesSection')}`);
    lines.push('');
    lines.push(assessment.notes.trim());
  }

  lines.push('');
  lines.push('---');
  lines.push(`*${t('report:footerNote')}*`);
  lines.push('');
  lines.push(`> ${t('report:disclaimer')}  `);
  lines.push(`> ${versionLine}`);
  lines.push('');

  return lines.join('\n');
}

export function downloadClinicalMarkdownReport(params: MarkdownReportParams): void {
  const markdown = generateClinicalMarkdownString(params);
  const patientName =
    params.patient?.fullName || params.t('common:patient.quickPatientPlaceholder');
  const safeName = patientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');

  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CliniDerm_${safeName || 'patient'}_${params.assessment.visitDate}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
