import { describe, expect, it } from 'vite-plus/test';

import type { TableGroupPeriod } from '#ui/components/Table/Table.types';

import { parseGroupKeyPeriod } from './parseGroupKeyPeriod.util';

type KeyCase = {
  readonly key: string;
  readonly period: TableGroupPeriod;
};

describe('parseGroupKeyPeriod', () => {
  it.each<KeyCase & { readonly start: string }>([
    { key: '2026-12-25', period: 'day', start: '2026-12-25T00:00:00.000Z' },
    { key: '2028-02-29', period: 'day', start: '2028-02-29T00:00:00.000Z' },
    { key: '0042-03-01', period: 'day', start: '0042-03-01T00:00:00.000Z' },
    { key: '2026-12', period: 'month', start: '2026-12-01T00:00:00.000Z' },
    { key: '2026-Q1', period: 'quarter', start: '2026-01-01T00:00:00.000Z' },
    { key: '2026-Q2', period: 'quarter', start: '2026-04-01T00:00:00.000Z' },
    { key: '2026-Q4', period: 'quarter', start: '2026-10-01T00:00:00.000Z' },
    { key: '2026', period: 'year', start: '2026-01-01T00:00:00.000Z' },
  ])('reads $key as the UTC start of its $period', ({ key, period, start }) => {
    expect(parseGroupKeyPeriod({ key, period })?.toISOString()).toBe(start);
  });

  it.each<KeyCase>([
    { key: '2026-12', period: 'day' },
    { key: '2026-02-30', period: 'day' },
    { key: '2026-12-25T00:00:00.000Z', period: 'day' },
    { key: ' 2026-12-25', period: 'day' },
    { key: '2026-01-00', period: 'day' },
    { key: '2026-01-32', period: 'day' },
    { key: '2026-13', period: 'month' },
    { key: '12026-12', period: 'month' },
    { key: '2026-00', period: 'month' },
    { key: '2026-12-25', period: 'month' },
    { key: '2026-Q5', period: 'quarter' },
    { key: '2026-4', period: 'quarter' },
    { key: '12026-Q4', period: 'quarter' },
    { key: '2026-Q41', period: 'quarter' },
    { key: '26', period: 'year' },
    { key: '12026', period: 'year' },
    { key: '20261', period: 'year' },
    { key: '(empty)', period: 'year' },
  ])('refuses $key, which is not a $period key', ({ key, period }) => {
    expect(parseGroupKeyPeriod({ key, period })).toBeUndefined();
  });
});
