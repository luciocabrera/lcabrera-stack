import { expect, it } from 'vite-plus/test';

import { assertEmptyValues } from './assert-empty-values.util.ts';

const allowed = { columns: ['id', 'name'], primaryKey: 'id' };

it('accepts allowed columns, and none', () => {
  expect(() => {
    assertEmptyValues({ ...allowed, emptyColumns: ['name'] });
    assertEmptyValues({ ...allowed, emptyColumns: [] });
  }).not.toThrow();
});

it('refuses a column outside the allowed ones, naming it', () => {
  expect(() => {
    assertEmptyValues({ ...allowed, emptyColumns: ['name', 'title'] });
  }).toThrow(
    new RangeError(
      'emptyValues names the column "title", which is not one of the allowed columns.',
    ),
  );
});

it('refuses the primary key, naming it', () => {
  expect(() => {
    assertEmptyValues({ ...allowed, emptyColumns: ['name', 'id'] });
  }).toThrow(
    new RangeError(
      'emptyValues names the primary key "id", which has no empty values to place.',
    ),
  );
});
