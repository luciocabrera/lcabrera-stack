import { describe, expect, it } from 'vite-plus/test';

import { styles } from '../AppNavigation.stylex';
import { getFooterDensityStyle } from './getFooterDensityStyle.util';

describe('getFooterDensityStyle', () => {
  it('returns footerDensityCompact for "compact"', () => {
    expect(getFooterDensityStyle('compact')).toBe(styles.footerDensityCompact);
  });

  it('returns footerDensityLarge for "large"', () => {
    expect(getFooterDensityStyle('large')).toBe(styles.footerDensityLarge);
  });

  it.each(['medium', 'small', undefined] as const)(
    'returns undefined for %s, whose body inset matches the footer',
    (size) => {
      expect(getFooterDensityStyle(size)).toBeUndefined();
    },
  );
});
