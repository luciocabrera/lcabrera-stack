import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import {
  MAX_TABLE_COUNT_DISTINCT_AGGREGATES,
  MAX_TABLE_GROUP_KEYS,
} from '../Table.constants';
import { resolveGroupingRefusalMessage } from './resolveGroupingRefusalMessage.util';

const translations = DEFAULT_TRANSLATIONS.columnGroupingRefusals;

describe('resolveGroupingRefusalMessage', () => {
  it('states the limit a refusal is about', () => {
    expect(
      resolveGroupingRefusalMessage({
        refusal: 'key-cap-reached',
        translations,
      }),
    ).toContain(`limited to ${MAX_TABLE_GROUP_KEYS} keys`);
    expect(
      resolveGroupingRefusalMessage({
        refusal: 'count-distinct-spent',
        translations,
      }),
    ).toContain(`at most ${MAX_TABLE_COUNT_DISTINCT_AGGREGATES} Distinct`);
  });

  it('answers a refusal without a limit as it is written', () => {
    expect(
      resolveGroupingRefusalMessage({ refusal: 'already-a-key', translations }),
    ).toBe(translations['already-a-key']);
  });
});
