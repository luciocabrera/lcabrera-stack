import { expect, it } from 'vite-plus/test';

import { assertIgnoreAccents } from './assert-ignore-accents.util.ts';

const columns = ['id', 'name'];

it.each([undefined, true, false, [], ['name']])(
  'accepts %o',
  (ignoreAccents) => {
    expect(() => {
      assertIgnoreAccents({ columns, ignoreAccents });
    }).not.toThrow();
  },
);

it('refuses a column outside the allowed ones, naming it', () => {
  expect(() => {
    assertIgnoreAccents({ columns, ignoreAccents: ['name', 'title'] });
  }).toThrow(
    new RangeError(
      'ignoreAccents names the column "title", which is not one of the allowed columns.',
    ),
  );
});
