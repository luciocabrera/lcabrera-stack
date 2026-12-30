import { expect, it } from 'vite-plus/test';

import { toEmptyPlacement } from './to-empty-placement.util.ts';

it('takes the place of the column over the one for the others', () => {
  const emptyValues = { columns: { sent: 'first' }, others: 'last' } as const;

  expect(toEmptyPlacement({ column: 'sent', emptyValues })).toBe('first');
  expect(toEmptyPlacement({ column: 'name', emptyValues })).toBe('last');
});

it('says nothing for a column nobody placed', () => {
  expect(toEmptyPlacement({ column: 'name' })).toBeUndefined();
  expect(
    toEmptyPlacement({
      column: 'name',
      emptyValues: { columns: { sent: 'first' } },
    }),
  ).toBeUndefined();
});

it('takes no place from the prototype for a column a request names', () => {
  expect(
    toEmptyPlacement({ column: 'constructor', emptyValues: { columns: {} } }),
  ).toBeUndefined();
});
