import { expect, it } from 'vite-plus/test';

import { toPartitionPinning } from './toPartitionPinning.util';

it('names the columns on each side by key', () => {
  expect(
    toPartitionPinning({
      centerCols: [{ key: 'paid', label: 'Paid' }],
      leftPinnedCols: [
        { key: 'place', label: 'Place' },
        { key: 'state', label: 'State' },
      ],
      rightPinnedCols: [{ key: 'actions', label: 'Actions' }],
    }),
  ).toStrictEqual({ left: ['place', 'state'], right: ['actions'] });
});
