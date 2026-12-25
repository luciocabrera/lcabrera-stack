import { describe, expect, it } from 'vite-plus/test';

import { deserializeFiltersFromURL } from '#ui/utils/urlState';

import { toDefaultFiltersParam } from './toDefaultFiltersParam.util';

describe('toDefaultFiltersParam', () => {
  it('writes the defaults in the form the URL filters param is read from', () => {
    const defaults = {
      name: { operator: 'contains', type: 'text', value: 'ana' },
      placedOn: { operator: 'after', type: 'date', value: '2026-12-25' },
    } as const;

    expect(
      deserializeFiltersFromURL(toDefaultFiltersParam(defaults)),
    ).toStrictEqual(defaults);
  });

  it('leaves out a column whose default is undefined', () => {
    const param = toDefaultFiltersParam({
      placedOn: { operator: 'before', type: 'date', value: '2026-12-25' },
      status: undefined,
    });

    expect(Object.keys(deserializeFiltersFromURL(param))).toStrictEqual([
      'placedOn',
    ]);
  });

  it('writes an empty object when every default is undefined', () => {
    expect(
      deserializeFiltersFromURL(toDefaultFiltersParam({ status: undefined })),
    ).toStrictEqual({});
  });
});
