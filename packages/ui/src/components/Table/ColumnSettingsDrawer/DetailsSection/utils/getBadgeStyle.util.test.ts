import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

import { styles } from '../DetailsSection.stylex';
import { getBadgeStyle } from './getBadgeStyle.util';

describe('getBadgeStyle', () => {
  it.each(['Yes', 'No', 'Maybe'])('returns a style for %s', (value) => {
    expect(
      getBadgeStyle({ labels: DEFAULT_LABELS.common, value }),
    ).toBeDefined();
  });

  it('returns different styles for Yes, No, and other', () => {
    const yes = getBadgeStyle({ labels: DEFAULT_LABELS.common, value: 'Yes' });
    const no = getBadgeStyle({ labels: DEFAULT_LABELS.common, value: 'No' });
    const none = getBadgeStyle({
      labels: DEFAULT_LABELS.common,
      value: 'Other',
    });
    expect(yes).not.toBe(no);
    expect(yes).not.toBe(none);
    expect(no).not.toBe(none);
  });

  it('follows the words of the active language', () => {
    const labels = { no: 'Nee', yes: 'Ja' };

    expect(getBadgeStyle({ labels, value: 'Ja' })).toBe(styles.badgeYes);
    expect(getBadgeStyle({ labels, value: 'Nee' })).toBe(styles.badgeNo);
  });
});
