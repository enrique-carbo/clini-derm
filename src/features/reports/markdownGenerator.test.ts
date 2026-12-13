import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { createInitialDraft } from '../scales/draftFactory';
import { generateClinicalMarkdownString } from './markdownGenerator';

const t = ((
  key: string,
  options?: Record<string, string | number>
) =>
  options
    ? `${key}:${Object.values(options).join('/')}`
    : key) as unknown as TFunction<['common', 'scales', 'report']>;

describe('generateClinicalMarkdownString', () => {
  it('includes the disclaimer and stamped versions', () => {
    const assessment = {
      ...createInitialDraft('p1', 'psoriasis'),
      evaluatedScales: ['pasi' as const],
    };

    const markdown = generateClinicalMarkdownString({
      assessment,
      patient: undefined,
      baseline: undefined,
      clinician: '',
      license: '',
      center: '',
      includeBreakdown: false,
      t,
    });

    expect(markdown).toContain('report:disclaimer');
    expect(markdown).toContain('report:versionLine:');
    expect(markdown).not.toContain('undefined');
  });
});
