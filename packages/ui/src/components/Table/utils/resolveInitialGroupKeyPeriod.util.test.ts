import { describe, expect, it } from 'vite-plus/test';

import type {
  TableColumnGrouping,
  TableColumnGroupingCapability,
} from '#ui/components/Table/Table.types';

import { resolveInitialGroupKeyPeriod } from './resolveInitialGroupKeyPeriod.util';

type Row = { readonly placed_at: string };

const groupableRaw: TableColumnGroupingCapability = {
  aggregates: ['count'],
  canGroup: true,
  column: 'placed_at',
  distinctEstimate: 40,
  periods: ['day', 'month', 'year'],
  role: 'dimension',
  typeName: 'timestamptz',
};

const refusedRaw: TableColumnGroupingCapability = {
  ...groupableRaw,
  canGroup: false,
  periods: ['month', 'quarter', 'year'],
  refusal: 'too-many-distinct',
};

type ResolveArgs = {
  readonly capability: TableColumnGroupingCapability | undefined;
  readonly grouping?: TableColumnGrouping;
};

const resolve = ({ capability, grouping }: ResolveArgs) =>
  resolveInitialGroupKeyPeriod<Row>({
    capability,
    column: {
      key: 'placed_at',
      label: 'Placed At',
      ...(grouping !== undefined && { grouping }),
    },
  });

describe('resolveInitialGroupKeyPeriod', () => {
  it('starts a column with no grouping options at the raw value, as before', () => {
    expect(resolve({ capability: groupableRaw })).toBeUndefined();
  });

  it('starts a column the catalogue refuses raw at its finest period, as before', () => {
    expect(resolve({ capability: refusedRaw })).toBe('month');
  });

  it('starts at the default period the capability offers', () => {
    expect(
      resolve({
        capability: groupableRaw,
        grouping: { defaultPeriod: 'month' },
      }),
    ).toBe('month');
  });

  it('prefers the default over the finest period on a column refused raw', () => {
    expect(
      resolve({ capability: refusedRaw, grouping: { defaultPeriod: 'year' } }),
    ).toBe('year');
  });

  it('ignores a default the capability does not offer, and starts raw', () => {
    expect(
      resolve({
        capability: groupableRaw,
        grouping: { defaultPeriod: 'quarter' },
      }),
    ).toBeUndefined();
  });

  it('ignores a default when the route resolved no capability', () => {
    expect(
      resolve({ capability: undefined, grouping: { defaultPeriod: 'day' } }),
    ).toBeUndefined();
  });

  it('starts at the first offered period when Raw is left out and no default is set', () => {
    expect(
      resolve({
        capability: groupableRaw,
        grouping: { isRawPeriodHidden: true },
      }),
    ).toBe('day');
  });

  it('starts at the default when Raw is left out and the default is offered', () => {
    expect(
      resolve({
        capability: groupableRaw,
        grouping: { defaultPeriod: 'year', isRawPeriodHidden: true },
      }),
    ).toBe('year');
  });

  it('falls back to the first offered period when Raw is left out and the default is not offered', () => {
    expect(
      resolve({
        capability: groupableRaw,
        grouping: {
          defaultPeriod: 'quarter',
          isRawPeriodHidden: true,
        },
      }),
    ).toBe('day');
  });

  it('starts raw when Raw is left out of a column that offers no period at all', () => {
    expect(
      resolve({
        capability: { ...groupableRaw, periods: [] },
        grouping: { isRawPeriodHidden: true },
      }),
    ).toBeUndefined();
  });

  it('starts raw when Raw is explicitly kept', () => {
    expect(
      resolve({
        capability: groupableRaw,
        grouping: { isRawPeriodHidden: false },
      }),
    ).toBeUndefined();
  });
});
