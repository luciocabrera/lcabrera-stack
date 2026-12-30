import { expect, it } from 'vite-plus/test';

import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';

import { resolveTableGroupTree } from './resolveTableGroupTree.util';

const KEYS = ['city', 'status'] as const;

const toRow = (...labels: readonly string[]) => ({
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates: [],
    count: 2,
    isSubtotal: labels.length < KEYS.length,
    path: labels.map((label, index) => ({
      columnKey: KEYS[index],
      label,
      value: label,
    })),
  },
});

const BERLIN_OPEN = toRow('Berlin', 'Open');
const BERLIN = toRow('Berlin');

it.each([
  { hasSingleRowSubtotals: undefined, rows: [BERLIN_OPEN, BERLIN] },
  { hasSingleRowSubtotals: true, rows: [BERLIN_OPEN, BERLIN] },
  { hasSingleRowSubtotals: false, rows: [BERLIN_OPEN] },
])(
  'gives $rows.length of two rows with the setting $hasSingleRowSubtotals',
  ({ hasSingleRowSubtotals, rows }) => {
    expect(
      resolveTableGroupTree({
        data: [BERLIN_OPEN, BERLIN],
        defaultFold: 'expanded',
        hasSingleRowSubtotals,
        toggledGroupPaths: new Set<string>(),
      }).rows,
    ).toStrictEqual(rows);
  },
);
