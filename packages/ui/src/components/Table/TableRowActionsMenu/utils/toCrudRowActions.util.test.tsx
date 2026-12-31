import { describe, expect, it, vi } from 'vite-plus/test';

import type { TableCrudConfig } from '#ui/components/Table/Table.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toCrudRowActions } from './toCrudRowActions.util';

const onDelete = vi.fn();

const summarize = (crud: TableCrudConfig) =>
  toCrudRowActions({
    crud,
    onDelete,
    record: 'Order',
    rowId: '7',
    search: '?sorting=a',
    translations: DEFAULT_TRANSLATIONS.table,
  }).map((action) => ({ ...action, icon: undefined }));

describe('toCrudRowActions', () => {
  it('describes what the table does with a record itself', () => {
    expect(summarize({ delete: true, read: true, update: true })).toEqual([
      { id: 'crud-read', isHidden: false, label: 'View Order', to: 'view/7' },
      { id: 'crud-update', isHidden: false, label: 'Edit Order', to: 'edit/7' },
      {
        id: 'crud-delete',
        isDanger: true,
        isHidden: false,
        label: 'Delete Order',
        onSelect: onDelete,
      },
    ]);
  });

  it('keeps the search string and the scroll position for nested routes', () => {
    expect(
      summarize({ isNested: true, read: true, update: true })
        .slice(0, 2)
        .map(({ preventScrollReset, to }) => ({ preventScrollReset, to })),
    ).toEqual([
      { preventScrollReset: true, to: 'view/7?sorting=a' },
      { preventScrollReset: true, to: 'edit/7?sorting=a' },
    ]);
  });

  it('hides what is not allowed', () => {
    expect(
      summarize({ delete: false, read: false, update: false }).map(
        ({ isHidden }) => isHidden,
      ),
    ).toEqual([true, true, true]);
  });
});
