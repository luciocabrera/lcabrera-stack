import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { applyDeclaredRenders } from './applyDeclaredRenders.util';

type Column = TableColumn<Record<string, unknown>>;

const stored: Column = {
  key: 'note',
  label: 'Stored',
  render: () => 'stored',
};
const declared: Column = {
  key: 'note',
  label: 'Declared',
  render: () => 'declared',
};
const renderLines = () => ['declared'];
const plain: Column = { key: 'plain', label: 'Plain' };

const toPartition = (column: Column) => ({
  centerCols: [column],
  leftPinnedCols: [column],
  rightPinnedCols: [column],
});

describe('applyDeclaredRenders', () => {
  it('takes the declared render in every group and keeps the rest of the stored column', () => {
    expect(
      applyDeclaredRenders({
        declaredColumns: [plain, declared],
        partition: toPartition(stored),
      }),
    ).toStrictEqual(toPartition({ ...stored, render: declared.render }));
  });

  it('takes the declared lines beside a render that did not change', () => {
    const lines: Column = { ...stored, renderLines: () => ['stored'] };

    expect(
      applyDeclaredRenders({
        declaredColumns: [{ ...plain, key: 'note', renderLines }],
        partition: toPartition(lines),
      }),
    ).toStrictEqual(toPartition({ ...lines, renderLines }));
    expect(
      applyDeclaredRenders({
        declaredColumns: [declared],
        partition: toPartition(lines),
      }),
    ).toStrictEqual(toPartition({ ...lines, render: declared.render }));
  });

  it('adds no key a stored column lacks', () => {
    const { centerCols } = applyDeclaredRenders({
      declaredColumns: [{ ...plain, renderLines: () => ['declared'] }],
      partition: toPartition({ ...plain, renderLines: () => ['stored'] }),
    });

    expect(Object.keys(centerCols[0] ?? {})).not.toContain('render');
  });

  it('keeps the same partition when the render did not change', () => {
    const partition = toPartition(stored);

    expect(
      applyDeclaredRenders({
        declaredColumns: [{ ...declared, render: stored.render }],
        partition,
      }),
    ).toBe(partition);
  });

  it.each(['centerCols', 'leftPinnedCols', 'rightPinnedCols'] as const)(
    'replaces only %s when only its column got another render',
    (changed) => {
      const partition = { ...toPartition(plain), [changed]: [plain, stored] };
      const next = applyDeclaredRenders({
        declaredColumns: [declared],
        partition,
      });

      expect(next).toStrictEqual({
        ...partition,
        [changed]: [plain, { ...stored, render: declared.render }],
      });
      expect(
        (['centerCols', 'leftPinnedCols', 'rightPinnedCols'] as const).filter(
          (group) => next[group] !== partition[group],
        ),
      ).toStrictEqual([changed]);
    },
  );

  it.each([
    { declaredColumns: undefined, name: 'nothing is declared' },
    { declaredColumns: [], name: 'the column is not declared' },
    {
      declaredColumns: [{ key: 'note', label: 'Declared' }],
      name: 'the declared column has no render',
    },
  ])('keeps the stored column when $name', ({ declaredColumns }) => {
    const { centerCols } = applyDeclaredRenders({
      declaredColumns,
      partition: toPartition(stored),
    });

    expect(centerCols[0]).toBe(stored);
  });

  it('does not add a render to a stored column that has none', () => {
    const { centerCols } = applyDeclaredRenders({
      declaredColumns: [{ ...plain, render: () => 'added' }],
      partition: toPartition(plain),
    });

    expect(centerCols[0]).toBe(plain);
  });
});
