import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';
import type { DeclaredQuickFilter } from './TableQuickFilters.types';

import { resolveQuickFilterBar } from './resolveQuickFilterBar.util';

type ReadArgs = {
  readonly canChoose?: boolean;
  readonly quickFilters?: readonly DeclaredQuickFilter[];
  readonly saved?: readonly string[];
};

type Visit = {
  readonly city: string;
  readonly day: string;
  readonly guest: string;
  readonly paid: boolean;
  readonly price: number;
};

const COLUMNS: readonly TableColumn<Visit>[] = [
  { dataType: 'boolean', key: 'paid', label: 'Paid' },
  { key: 'city', label: 'City' },
  { dataType: 'number', key: 'price', label: 'Price' },
  { key: 'guest', label: 'Guest' },
  { dataType: 'date', key: 'day', label: 'Day' },
];

const DECLARED = [
  { columnKey: 'day' },
  { columnKey: 'guest', placeholder: 'Any name' },
  { columnKey: 'paid' },
];

const read = ({
  canChoose = true,
  quickFilters = DECLARED,
  saved,
}: ReadArgs = {}) => {
  const bar = resolveQuickFilterBar({
    canChoose,
    columns: COLUMNS,
    quickFilters,
    saved,
  });

  return {
    ...bar,
    controls: bar.controls.map(
      ({ column: { label }, placeholder = '' }) => label + placeholder,
    ),
  };
};

const shown = (columnKey: string) => ({ columnKey, isShown: true });

const hidden = (columnKey: string) => ({ columnKey, isShown: false });

describe('resolveQuickFilterBar', () => {
  it('starts from the declared bar, with the search box in first place', () => {
    expect(read()).toStrictEqual({
      choices: [shown('day'), shown('paid'), hidden('city')],
      controls: ['GuestAny name', 'Day', 'Paid'],
      defaultChoices: [shown('day'), shown('paid'), hidden('city')],
      fixedKeys: ['guest'],
    });
  });

  it('leaves the bar as declared where the reader cannot choose', () => {
    expect(read({ canChoose: false, saved: ['city'] })).toStrictEqual({
      choices: [shown('day'), shown('paid'), hidden('city')],
      controls: ['Day', 'GuestAny name', 'Paid'],
      defaultChoices: [shown('day'), shown('paid'), hidden('city')],
      fixedKeys: ['guest'],
    });
  });

  it('puts the first search box before what the reader chose', () => {
    expect(read({ saved: ['city', 'day'] })).toStrictEqual({
      choices: [shown('city'), shown('day'), hidden('paid')],
      controls: ['GuestAny name', 'City', 'Day'],
      defaultChoices: [shown('day'), shown('paid'), hidden('city')],
      fixedKeys: ['guest'],
    });
  });

  it('keeps those the app always shows, after the search box', () => {
    expect(
      read({
        quickFilters: [
          { columnKey: 'paid', isAlwaysShown: true },
          { columnKey: 'guest', isAlwaysShown: true },
          { columnKey: 'price', isAlwaysShown: true },
          { columnKey: 'day' },
        ],
        saved: [],
      }),
    ).toMatchObject({
      choices: [hidden('city'), hidden('day')],
      controls: ['Guest', 'Paid'],
      fixedKeys: ['guest', 'paid'],
    });
  });

  it('has nothing fixed in a bar without a search box', () => {
    expect(
      read({ quickFilters: [{ columnKey: 'day' }], saved: ['paid'] }),
    ).toMatchObject({ controls: ['Paid'], fixedKeys: [] });
  });

  it('leaves out saved ones it does not know or already has', () => {
    expect(
      read({ saved: ['gone', 'price', 'guest', 'city', 'city'] }),
    ).toMatchObject({
      choices: [shown('city'), hidden('paid'), hidden('day')],
      controls: ['GuestAny name', 'City'],
    });
  });

  it('keeps the chosen order when more is named than there is to choose', () => {
    expect(
      read({ saved: ['gone', 'day', 'price', 'city', 'guest', 'paid'] }),
    ).toMatchObject({
      choices: [shown('day'), shown('city'), shown('paid')],
      controls: ['GuestAny name', 'Day', 'City', 'Paid'],
    });
  });

  it('lists a bar that declares every column in its declared order', () => {
    expect(
      read({
        quickFilters: ['guest', 'day', 'city', 'paid'].map((columnKey) => ({
          columnKey,
        })),
      }).defaultChoices,
    ).toStrictEqual([shown('day'), shown('city'), shown('paid')]);
  });
});
