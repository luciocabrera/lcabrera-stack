import { describe, expect, it } from 'vite-plus/test';

import type {
  TableColumn,
  TableColumnGroupingCapability,
} from '#ui/components/Table/Table.types';

import { MAX_TABLE_GROUP_KEYS } from '#ui/components/Table/Table.constants';
import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { resolveColumnGroupingChoices } from './resolveColumnGroupingChoices.util';

type Row = Record<string, unknown>;

const amount: TableColumn<Row> = {
  dataType: 'number',
  key: 'amount',
  label: 'Amount',
};

const capability = (
  overrides: Partial<TableColumnGroupingCapability> = {},
): TableColumnGroupingCapability =>
  ({
    aggregates: ['sum', 'avg'],
    canGroup: true,
    column: 'amount',
    periods: [],
    role: 'measure',
    typeName: 'numeric',
    ...overrides,
  }) as TableColumnGroupingCapability;

type ChoiceValuesArgs<TData> = Omit<
  Parameters<typeof resolveColumnGroupingChoices<TData>>[0],
  'translations'
>;

const choiceValues = <TData>(args: ChoiceValuesArgs<TData>) =>
  resolveColumnGroupingChoices<TData>({
    ...args,
    translations: DEFAULT_TRANSLATIONS,
  }).options.map((choice) => choice.value);

const refusalOf = <TData>(args: ChoiceValuesArgs<TData>) =>
  resolveColumnGroupingChoices<TData>({
    ...args,
    translations: DEFAULT_TRANSLATIONS,
  }).refusal;

const cappedKeys = Array.from(
  { length: MAX_TABLE_GROUP_KEYS },
  (_unused, index) => `key_${String(index)}`,
);

describe('resolveColumnGroupingChoices', () => {
  it('offers the group key first, then every aggregate the column supports', () => {
    expect(
      choiceValues<Row>({
        aggregates: [],
        capability: capability(),
        column: amount,
        groupingKeys: ['region'],
      }),
    ).toStrictEqual(['group-key', 'sum', 'avg']);
  });

  it('drops an aggregate already applied to that column', () => {
    expect(
      choiceValues<Row>({
        aggregates: [{ columnKey: 'amount', fn: 'sum' }],
        capability: capability(),
        column: amount,
        groupingKeys: ['region'],
      }),
    ).toStrictEqual(['group-key', 'avg']);
  });

  it('withholds the group key at the depth cap', () => {
    expect(
      choiceValues<Row>({
        aggregates: [],
        capability: capability(),
        column: amount,
        groupingKeys: cappedKeys,
      }),
    ).toStrictEqual(['sum', 'avg']);
  });

  it('offers nothing for a column that can be neither', () => {
    expect(
      resolveColumnGroupingChoices<Row>({
        aggregates: [],
        capability: capability({ aggregates: [] }),
        column: { ...amount, isGroupable: false },
        groupingKeys: ['region'],
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toStrictEqual({ options: [], refusal: 'not-offered' });
  });

  it('offers nothing for a column this route does not declare', () => {
    expect(
      resolveColumnGroupingChoices<Row>({
        aggregates: [],
        capability: capability(),
        column: undefined,
        groupingKeys: ['region'],
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toStrictEqual({ options: [], refusal: 'not-offered' });
  });

  it('names the key cap, not the column, when only the cap is in the way', () => {
    expect(
      refusalOf<Row>({
        aggregates: [
          { columnKey: 'amount', fn: 'avg' },
          { columnKey: 'amount', fn: 'sum' },
        ],
        capability: capability(),
        column: amount,
        groupingKeys: cappedKeys,
      }),
    ).toBe('key-cap-reached');
  });

  it('names an exhausted column rather than calling it unavailable', () => {
    expect(
      refusalOf<Row>({
        aggregates: [
          { columnKey: 'amount', fn: 'avg' },
          { columnKey: 'amount', fn: 'sum' },
        ],
        capability: capability(),
        column: { ...amount, isGroupable: false },
        groupingKeys: ['region'],
      }),
    ).toBe('column-exhausted');
  });

  it('names the distinct-count budget rather than calling it unavailable', () => {
    expect(
      refusalOf<Row>({
        aggregates: [{ columnKey: 'other', fn: 'countDistinct' }],
        capability: capability({ aggregates: ['countDistinct'] }),
        column: { ...amount, isGroupable: false },
        groupingKeys: ['region'],
      }),
    ).toBe('count-distinct-spent');
  });

  it('reports a column the grouping already keys as already applied', () => {
    expect(
      refusalOf<Row>({
        aggregates: [],
        capability: capability(),
        column: amount,
        groupingKeys: ['amount'],
      }),
    ).toBe('already-a-key');
  });

  it('reports no refusal while it has something to offer', () => {
    expect(
      refusalOf<Row>({
        aggregates: [],
        capability: capability(),
        column: amount,
        groupingKeys: ['region'],
      }),
    ).toBeUndefined();
  });
});
