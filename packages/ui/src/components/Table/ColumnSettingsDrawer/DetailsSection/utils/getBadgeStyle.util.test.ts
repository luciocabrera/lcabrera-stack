import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { styles } from '../DetailsSection.stylex';
import { getBadgeStyle } from './getBadgeStyle.util';

describe('getBadgeStyle', () => {
  it.each(['Yes', 'No', 'Maybe'])('returns a style for %s', (value) => {
    expect(
      getBadgeStyle({ translations: DEFAULT_TRANSLATIONS.common, value }),
    ).toBeDefined();
  });

  it('returns different styles for Yes, No, and other', () => {
    const yes = getBadgeStyle({
      translations: DEFAULT_TRANSLATIONS.common,
      value: 'Yes',
    });
    const no = getBadgeStyle({
      translations: DEFAULT_TRANSLATIONS.common,
      value: 'No',
    });
    const none = getBadgeStyle({
      translations: DEFAULT_TRANSLATIONS.common,
      value: 'Other',
    });
    expect(yes).not.toBe(no);
    expect(yes).not.toBe(none);
    expect(no).not.toBe(none);
  });

  it('follows the words of the active language', () => {
    const translations = { no: 'Nee', yes: 'Ja' };

    expect(getBadgeStyle({ translations, value: 'Ja' })).toBe(styles.badgeYes);
    expect(getBadgeStyle({ translations, value: 'Nee' })).toBe(styles.badgeNo);
  });
});
