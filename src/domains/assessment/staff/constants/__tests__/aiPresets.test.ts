import { describe, expect, it } from 'vitest';

import { AI_GENERATION_PRESETS } from '../aiPresets';

describe('AI_GENERATION_PRESETS', () => {
  it('covers all major Indonesian national exam tracks with valid configurations', () => {
    const ids = AI_GENERATION_PRESETS.map((preset) => preset.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'cpns-twk',
        'cpns-tiu',
        'cpns-tkp',
        'utbk-pm',
        'utbk-lbi',
        'kedinasan',
        'sd',
        'smp',
        'sma',
      ]),
    );

    for (const preset of AI_GENERATION_PRESETS) {
      expect(preset.subject.length).toBeGreaterThan(2);
      expect(preset.topic.length).toBeGreaterThan(2);
      expect(preset.optionCount).toBeGreaterThanOrEqual(4);
      expect(preset.optionCount).toBeLessThanOrEqual(5);
    }
  });

  it('configures CPNS TKP with weighted scoring and 5 options', () => {
    const tkp = AI_GENERATION_PRESETS.find((preset) => preset.id === 'cpns-tkp');
    expect(tkp).toBeDefined();
    expect(tkp?.weightedScoring).toBe(true);
    expect(tkp?.optionCount).toBe(5);
    expect(tkp?.questionType).toBe('SINGLE_CHOICE');
  });

  it('enables KaTeX for math-heavy presets', () => {
    const tiu = AI_GENERATION_PRESETS.find((preset) => preset.id === 'cpns-tiu');
    const utbkMath = AI_GENERATION_PRESETS.find((preset) => preset.id === 'utbk-pm');
    expect(tiu?.useKatex).toBe(true);
    expect(utbkMath?.useKatex).toBe(true);
  });

  it('complies with Bagian 14 by avoiding official agency or exam claims', () => {
    for (const preset of AI_GENERATION_PRESETS) {
      const text = `${preset.label} ${preset.competency} ${preset.additionalInstruction}`;
      expect(text).not.toMatch(/CAT BKN|standar SNPMB|resmi/i);
    }
  });
});
