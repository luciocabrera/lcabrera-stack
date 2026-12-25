import { describe, expect, it } from 'vite-plus/test';

import type {
  TableGroupPeriod,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { resolveGroupDetailsHref } from './resolveGroupDetailsHref.util';

const NO_PERIODS: Readonly<Record<string, TableGroupPeriod>> = {};

const summaryOf = (
  overrides: Partial<TableGroupRowSummary> = {},
): TableGroupRowSummary =>
  ({
    count: 12,
    isSubtotal: false,
    path: [{ columnKey: 'shipping_country', label: 'France', value: 'France' }],
    ...overrides,
  }) as TableGroupRowSummary;

const resolve = (
  args: Partial<Parameters<typeof resolveGroupDetailsHref>[0]>,
) =>
  resolveGroupDetailsHref({
    groupDetailsPath: '/enterprise-orders/group',
    groupingKeys: ['shipping_country'],
    periods: NO_PERIODS,
    search: '',
    summary: summaryOf(),
    ...args,
  });

const paramsOf = (href = '') => new URL(href, 'http://table.test').searchParams;

const groupParamOf = (href: string | undefined) =>
  href === undefined ? undefined : paramsOf(href).get('group');

describe('resolveGroupDetailsHref', () => {
  it('links a complete group to the details route', () => {
    const href = resolve({});

    expect(href?.startsWith('/enterprise-orders/group?')).toBe(true);
    expect(JSON.parse(groupParamOf(href) ?? '{}')).toStrictEqual({
      isSubtotal: false,
      keys: ['shipping_country'],
      path: [{ columnKey: 'shipping_country', value: 'France' }],
    });
  });

  it('drops the display label from the token', () => {
    expect(groupParamOf(resolve({}))).not.toContain('label');
  });

  it('offers nothing when the route serves no group details', () => {
    expect(resolve({ groupDetailsPath: undefined })).toBeUndefined();
  });

  it('offers nothing for a subtotal', () => {
    expect(
      resolve({ summary: summaryOf({ isSubtotal: true }) }),
    ).toBeUndefined();
  });

  it('offers nothing for an incomplete path', () => {
    expect(
      resolve({ groupingKeys: ['shipping_country', 'status'] }),
    ).toBeUndefined();
  });

  it('offers nothing for the grand total', () => {
    expect(
      resolve({ groupingKeys: [], summary: summaryOf({ path: [] }) }),
    ).toBeUndefined();
  });

  it('carries every other search param through', () => {
    const href = resolve({
      search: '?filters=%7B%22status%22%3A1%7D&sorting=x',
    });
    const params = paramsOf(href);

    expect(params.get('filters')).toBe('{"status":1}');
    expect(params.get('sorting')).toBe('x');
  });

  it('carries the granularity a temporal key was grouped at', () => {
    const href = resolve({
      groupingKeys: ['order_date'],
      periods: { order_date: 'month' },
      summary: summaryOf({
        path: [
          { columnKey: 'order_date', label: '2021-03', value: '2021-03-01' },
        ],
      }),
    });

    expect(JSON.parse(groupParamOf(href) ?? '{}')).toMatchObject({
      periods: { order_date: 'month' },
    });
  });

  it('seeds the nested namespace from the list’s filters and sorting', () => {
    const href = resolve({
      search: '?filters=%7B%22status%22%3A%22open%22%7D&sorting=abc&page=2',
    });
    const params = new URL(href ?? '', 'http://table.test').searchParams;

    expect(params.get('nested.filters')).toBe('{"status":"open"}');
    expect(params.get('nested.sorting')).toBe('abc');
    expect(params.get('filters')).toBe('{"status":"open"}');
    expect(params.get('sorting')).toBe('abc');
    expect(params.get('page')).toBe('2');
  });

  it('clears a nested param left behind by another group', () => {
    const href = resolve({
      search: '?nested.filters=%7B%22status%22%3A%22from-group-a%22%7D&page=2',
    });
    const params = new URL(href ?? '', 'http://table.test').searchParams;

    expect(params.has('nested.filters')).toBe(false);
    expect(params.get('page')).toBe('2');
  });

  it('replaces a stale nested param with the list’s own state', () => {
    const href = resolve({
      search:
        '?filters=%7B%22status%22%3A%22list%22%7D&nested.filters=%7B%22status%22%3A%22from-group-a%22%7D',
    });
    const params = new URL(href ?? '', 'http://table.test').searchParams;

    expect(params.get('nested.filters')).toBe('{"status":"list"}');
  });

  it('adds no nested params when the list carries none', () => {
    const href = resolve({ search: '?page=2' });
    const params = new URL(href ?? '', 'http://table.test').searchParams;

    expect(params.has('nested.filters')).toBe(false);
    expect(params.has('nested.sorting')).toBe(false);
  });

  it('seeds the nested filters from the applied default when the list URL names none', () => {
    const href = resolve({
      defaultFiltersParam: '{"status":"open"}',
      search: '?page=2',
    });
    const params = paramsOf(href);

    expect(params.get('nested.filters')).toBe('{"status":"open"}');
    expect(params.has('filters')).toBe(false);
  });

  it('prefers the list URL’s filters over the applied default', () => {
    const href = resolve({
      defaultFiltersParam: '{"status":"open"}',
      search: '?filters=%7B%7D',
    });

    expect(paramsOf(href).get('nested.filters')).toBe('{}');
  });
});
