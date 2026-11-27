import {
  normalizeSingleKeyword,
  normalizeKeywordList,
  serializeKeywords,
} from './keyword-normalizer';

describe('Keyword Normalizer Utility', () => {
  it('trims leading/trailing spaces and collapses internal spaces', () => {
    expect(normalizeSingleKeyword('   Automatic    Barrier   System  ')).toBe(
      'Automatic Barrier System',
    );
  });

  it('normalizes Unicode text and preserves Arabic and technical terms', () => {
    expect(normalizeSingleKeyword('  ZKTeco-F18   IP67  ')).toBe('ZKTeco-F18 IP67');
    expect(normalizeSingleKeyword('  بوابات   أمنية   ذكية ')).toBe('بوابات أمنية ذكية');
  });

  it('rejects empty strings and punctuation-only strings', () => {
    expect(normalizeSingleKeyword('')).toBeNull();
    expect(normalizeSingleKeyword('    ')).toBeNull();
    expect(normalizeSingleKeyword('---...,,,!!!')).toBeNull();
    expect(normalizeSingleKeyword(' , ; | ')).toBeNull();
  });

  it('deduplicates keywords case-insensitively while preserving first occurrence casing', () => {
    const list = normalizeKeywordList([
      'Automatic Barrier',
      '  automatic   barrier ',
      'CCTV Camera',
      'cctv camera',
      'ZKTeco F18',
    ]);
    expect(list).toEqual(['Automatic Barrier', 'CCTV Camera', 'ZKTeco F18']);
  });

  it('parses comma-separated legacy focusKeyword strings cleanly', () => {
    const list = normalizeKeywordList(
      'Access Control,  Biometric Terminal , , --- , access control, Turnstile Gate-SG1000',
    );
    expect(list).toEqual([
      'Access Control',
      'Biometric Terminal',
      'Turnstile Gate-SG1000',
    ]);
    expect(serializeKeywords(list)).toBe(
      'Access Control, Biometric Terminal, Turnstile Gate-SG1000',
    );
  });
});

