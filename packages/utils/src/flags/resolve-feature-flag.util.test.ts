import { describe, expect, it } from 'vite-plus/test';

import { resolveFeatureFlag } from './resolve-feature-flag.util';

describe.each([{ fallback: true }, { fallback: false }])(
  'with the fallback $fallback',
  ({ fallback }) => {
    it.each(['1', 'on', 'true', 'yes', 'enabled'])('reads %s as on', (word) => {
      expect(resolveFeatureFlag({ fallback, value: word })).toBe(true);
      expect(resolveFeatureFlag({ fallback, value: word.toUpperCase() })).toBe(
        true,
      );
      expect(resolveFeatureFlag({ fallback, value: ` ${word}\n` })).toBe(true);
    });

    it.each(['0', 'off', 'false', 'no', 'disabled'])(
      'reads %s as off',
      (word) => {
        expect(resolveFeatureFlag({ fallback, value: word })).toBe(false);
        expect(
          resolveFeatureFlag({ fallback, value: word.toUpperCase() }),
        ).toBe(false);
        expect(resolveFeatureFlag({ fallback, value: `\t${word} ` })).toBe(
          false,
        );
      },
    );

    it.each([
      { value: undefined },
      { value: '' },
      { value: '  ' },
      { value: 'maybe' },
      { value: 'toString' },
      { value: 'on off' },
    ])('answers the fallback for "$value"', ({ value }) => {
      expect(resolveFeatureFlag({ fallback, value })).toBe(fallback);
    });
  },
);
