import { describe, expect, it } from 'vite-plus/test';

import { toStaticFilterOptionLabels } from './toStaticFilterOptionLabels.util';

describe('toStaticFilterOptionLabels', () => {
  it('pairs every value with its label, in the order of the values', () => {
    const result = toStaticFilterOptionLabels({
      kind: 'static',
      labels: { closed: 'Closed', open: 'Open' },
      values: ['open', 'closed'],
    });

    expect(result?.options).toStrictEqual([
      { label: 'Open', value: 'open' },
      { label: 'Closed', value: 'closed' },
    ]);
    expect(result?.toLabel('closed')).toBe('Closed');
  });

  it('shows a value with no label as the value itself', () => {
    const result = toStaticFilterOptionLabels({
      kind: 'static',
      labels: { open: 'Open' },
      values: ['open', 'on_hold'],
    });

    expect(result?.options).toStrictEqual([
      { label: 'Open', value: 'open' },
      { label: 'on_hold', value: 'on_hold' },
    ]);
    expect(result?.toLabel('archived')).toBe('archived');
  });

  it('reads only the labels given, never a name the object inherits', () => {
    const result = toStaticFilterOptionLabels({
      kind: 'static',
      labels: {},
      values: ['toString', 'constructor'],
    });

    expect(result?.options).toStrictEqual([
      { label: 'toString', value: 'toString' },
      { label: 'constructor', value: 'constructor' },
    ]);
  });

  it('answers nothing for a static descriptor without labels', () => {
    expect(
      toStaticFilterOptionLabels({ kind: 'static', values: ['open'] }),
    ).toBeUndefined();
  });

  it('answers nothing for a distinct descriptor or no descriptor', () => {
    expect(
      toStaticFilterOptionLabels({
        kind: 'distinct',
        params: { columnName: 'state', tableName: 'tickets' },
        transport: 'loader',
      }),
    ).toBeUndefined();
    expect(toStaticFilterOptionLabels(undefined)).toBeUndefined();
  });
});
