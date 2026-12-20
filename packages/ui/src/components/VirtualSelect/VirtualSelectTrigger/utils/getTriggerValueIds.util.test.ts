import { describe, expect, it } from 'vite-plus/test';

import { getTriggerValueIds } from './getTriggerValueIds.util';

describe('getTriggerValueIds', () => {
  it('numbers one id per value', () => {
    expect(getTriggerValueIds({ triggerId: 't', valueCount: 2 })).toEqual([
      't-value-0',
      't-value-1',
    ]);
  });
});
