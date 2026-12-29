import { expect, it } from 'vite-plus/test';

import { assertEmptyValues } from './assert-empty-values.util.ts';

const columns = ['id', 'name'];

it('accepts allowed columns, and none', () => {
  expect(() => {
    assertEmptyValues({ columns, emptyColumns: ['name'] });
    assertEmptyValues({ columns, emptyColumns: [] });
  }).not.toThrow();
});

it('refuses a column outside the allowed ones, naming it', () => {
  expect(() => {
    assertEmptyValues({ columns, emptyColumns: ['name', 'title'] });
  }).toThrow(
    new RangeError(
      'emptyValues names the column "title", which is not one of the allowed columns.',
    ),
  );
});
