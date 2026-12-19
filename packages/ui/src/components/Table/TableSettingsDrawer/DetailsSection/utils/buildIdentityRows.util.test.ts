import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

import { buildIdentityRows } from './buildIdentityRows.util';

const labels = DEFAULT_LABELS.tableSettings;

describe('buildIdentityRows', () => {
  it('gives every row its own key', () => {
    expect(
      buildIdentityRows({
        labels,
        schemaName: 'public',
        tableName: 'orders',
        title: 'Orders',
      }).map(({ key, value }) => [key, value]),
    ).toEqual([
      ['title', 'Orders'],
      ['table-name', 'orders'],
      ['schema-name', 'public'],
    ]);
  });

  it('leaves out a row with no value', () => {
    expect(buildIdentityRows({ labels })).toEqual([]);
  });
});
