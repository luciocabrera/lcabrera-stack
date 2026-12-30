import { describe, expect, it } from 'vite-plus/test';

import { areDatesWhole } from './areDatesWhole.util';

const MAY = '2026-05-01';
const JUNE = '2026-06-30';

describe('areDatesWhole', () => {
  it.each([
    { from: '0202-05-01', isWhole: false, to: '' },
    { from: '', isWhole: false, to: '0002-05-01' },
    { from: '12026-05-01', isWhole: false, to: '' },
    { from: MAY, isWhole: true, to: JUNE },
    { from: '', isWhole: true, to: '' },
  ])('takes "$from" to "$to" as whole: $isWhole', ({ from, isWhole, to }) => {
    expect(areDatesWhole({ from, to })).toBe(isWhole);
  });
});
