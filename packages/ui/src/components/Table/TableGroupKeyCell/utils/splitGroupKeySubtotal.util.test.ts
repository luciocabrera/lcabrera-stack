import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { splitGroupKeySubtotal } from './splitGroupKeySubtotal.util';

describe('splitGroupKeySubtotal', () => {
  it('splits the default wording around the group', () => {
    expect(
      splitGroupKeySubtotal(DEFAULT_TRANSLATIONS.grouping.subtotal),
    ).toStrictEqual({ after: ' total', before: '' });
  });

  it('keeps wording on both sides of the group', () => {
    expect(
      splitGroupKeySubtotal((group) => `Total for ${group}.`),
    ).toStrictEqual({ after: '.', before: 'Total for ' });
  });

  it('answers nothing when the wording does not name the group', () => {
    expect(splitGroupKeySubtotal(() => 'Subtotal')).toBeUndefined();
  });

  it('answers nothing when the wording names the group twice', () => {
    expect(
      splitGroupKeySubtotal((group) => `${group}: ${group} total`),
    ).toBeUndefined();
  });
});
