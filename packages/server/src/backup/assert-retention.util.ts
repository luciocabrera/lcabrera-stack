import type { BackupRetention } from './backup.types.ts';

import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';

export const assertRetention = (retention: BackupRetention) => {
  if ('count' in retention) {
    assertWholeNumber({ name: 'retention.count', value: retention.count });
    return;
  }

  if (!Number.isFinite(retention.maxAgeDays) || retention.maxAgeDays <= 0) {
    throw new RangeError('retention.maxAgeDays must be a positive number.');
  }
};
