import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

import {
  MAX_TABLE_COUNT_DISTINCT_AGGREGATES,
  MAX_TABLE_GROUP_KEYS,
} from '../Table.constants';
import { resolveGroupingRefusalMessage } from './resolveGroupingRefusalMessage.util';

const labels = DEFAULT_LABELS.columnGroupingRefusals;

describe('resolveGroupingRefusalMessage', () => {
  it('states the limit a refusal is about', () => {
    expect(
      resolveGroupingRefusalMessage({ labels, refusal: 'key-cap-reached' }),
    ).toContain(`limited to ${MAX_TABLE_GROUP_KEYS} keys`);
    expect(
      resolveGroupingRefusalMessage({
        labels,
        refusal: 'count-distinct-spent',
      }),
    ).toContain(`at most ${MAX_TABLE_COUNT_DISTINCT_AGGREGATES} Distinct`);
  });

  it('answers a refusal without a limit as it is written', () => {
    expect(
      resolveGroupingRefusalMessage({ labels, refusal: 'already-a-key' }),
    ).toBe(labels['already-a-key']);
  });
});
