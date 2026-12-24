import { describe, expect, it } from 'vite-plus/test';

import { createStaticFilterOptions } from './createStaticFilterOptions.util';

describe('createStaticFilterOptions', () => {
  const values = ['Pending', 'Shipped', 'Delivered'];

  it('emits a serializable static descriptor carrying the values', () => {
    const result = createStaticFilterOptions(values);

    expect(result).toEqual({
      filterOptionsDescriptor: {
        kind: 'static',
        values: ['Pending', 'Shipped', 'Delivered'],
      },
    });
  });

  it('contains no function members (loader-boundary safe)', () => {
    const result = createStaticFilterOptions(values);

    expect(
      Object.values(result.filterOptionsDescriptor ?? {}).every(
        (member) => typeof member !== 'function',
      ),
    ).toBe(true);
  });

  it('works with an empty values array', () => {
    const result = createStaticFilterOptions([]);

    expect(result.filterOptionsDescriptor).toEqual({
      kind: 'static',
      values: [],
    });
  });

  it('carries no labels member when none are given', () => {
    const result = createStaticFilterOptions(values);

    expect(Object.keys(result.filterOptionsDescriptor ?? {})).toStrictEqual([
      'kind',
      'values',
    ]);
  });

  it('splits labelled options into the values and a label per value', () => {
    const result = createStaticFilterOptions([
      { label: 'Open', value: 'open' },
      { label: 'On hold', value: 'on_hold' },
    ]);

    expect(result.filterOptionsDescriptor).toStrictEqual({
      kind: 'static',
      labels: { on_hold: 'On hold', open: 'Open' },
      values: ['open', 'on_hold'],
    });
  });

  it('keeps the order of the options and labels only the ones given a label', () => {
    const result = createStaticFilterOptions([
      'open',
      { label: 'On hold', value: 'on_hold' },
      'closed',
    ]);

    expect(result.filterOptionsDescriptor).toStrictEqual({
      kind: 'static',
      labels: { on_hold: 'On hold' },
      values: ['open', 'on_hold', 'closed'],
    });
  });

  it('emits labels that survive a JSON round trip', () => {
    const result = createStaticFilterOptions([
      { label: 'Open', value: 'open' },
    ]);

    expect(JSON.stringify(result.filterOptionsDescriptor)).toBe(
      '{"kind":"static","labels":{"open":"Open"},"values":["open"]}',
    );
  });
});
