import { describe, expect, it } from 'vite-plus/test';

import { isAriaInvalid } from './isAriaInvalid.util';

describe('isAriaInvalid', () => {
  it.each([true, 'true', 'grammar', 'spelling'] as const)(
    'reads %s as invalid',
    (value) => {
      expect(isAriaInvalid(value)).toBe(true);
    },
  );

  it.each([undefined, false, 'false'] as const)(
    'reads %s as valid',
    (value) => {
      expect(isAriaInvalid(value)).toBe(false);
    },
  );
});
