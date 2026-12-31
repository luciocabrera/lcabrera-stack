// @vitest-environment jsdom
/**
 * The sort above a table's cards, one line per sorted column.
 */

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { TableColumn, TableProps } from './Table.types';

import { Table } from './Table.component';
import { styles } from './TableCardsSort/TableCardsSortLine/TableCardsSortLine.stylex';

type Visit = {
  readonly city: string;
  readonly guest: string;
  readonly id: string;
  readonly nights: number;
};

const ROWS: readonly Visit[] = [
  { city: 'Oslo', guest: 'Bo', id: 'a', nights: 2 },
  { city: 'Bern', guest: 'Cy', id: 'b', nights: 2 },
  { city: 'Oslo', guest: 'Al', id: 'c', nights: 1 },
  { city: 'Bern', guest: 'Di', id: 'd', nights: 5 },
];

const COLUMNS: readonly TableColumn<Visit>[] = [
  {
    compact: 'title',
    isPrimaryKey: true,
    key: 'guest',
    label: 'Guest',
    render: ({ guest }) => <a href={`/visits/${guest}`}>{guest}</a>,
  },
  { key: 'city', label: 'City' },
  { dataType: 'number', key: 'nights', label: 'Nights' },
];

const renderVisits = (
  props: Pick<
    TableProps<Visit, readonly Visit[]>,
    'initialSorting' | 'sortMode'
  > = {},
) =>
  render(
    <Table
      columns={COLUMNS}
      compactLayout='cards'
      features={{ columnMenu: true }}
      layout='static'
      response={ROWS}
      title='Visits'
      {...props}
    />,
  );

const sort = () => within(screen.getByTestId('table-cards-sort'));

const guests = () =>
  screen.getAllByRole('link').map(({ textContent }) => textContent);

const lists = () => sort().getAllByRole<HTMLSelectElement>('combobox');

const values = () => lists().map(({ value }) => value);

const choicesOf = (line: number) =>
  [...(lists()[line]?.options ?? [])].map(({ value }) => value);

const pick = ({
  line,
  value,
}: {
  readonly line: number;
  readonly value: string;
}) => {
  const list = lists()[line];

  if (list === undefined) throw new Error(`no line ${line}`);

  fireEvent.change(list, { target: { value } });
};

const press = (name: string) => {
  fireEvent.click(sort().getByRole('button', { name }));
};

const directions = () =>
  sort()
    .getAllByRole('button', { name: /^Sort direction/u })
    .map((button) => button.getAttribute('aria-label'));

const isWritten = (element: Element) =>
  [...element.querySelectorAll('span')].every(
    (part) =>
      !hasStylexStyle({ element: part, style: buttonStyles.labelHidden }),
  );

const addButton = () =>
  sort().queryByRole('button', { name: 'Add another sort' });

const signs = () =>
  sort()
    .getAllByRole('button', {
      hidden: true,
      name: /^(?:Back|Clear|Remove)/u,
    })
    .map((button) => button.querySelector('svg')?.outerHTML);

describe('the sort of cards by several columns', () => {
  afterEach(() => {
    cleanup();
  });

  it('writes the direction out in the first line, and draws it as an icon alone in the line after it', () => {
    renderVisits({
      initialSorting: [
        { columnKey: 'city', direction: 'asc' },
        { columnKey: 'guest', direction: 'asc' },
      ],
    });

    const removers = sort().getAllByRole('button', { name: /^Remove/u });
    const first = sort().getByRole('button', {
      name: 'Sort direction: Ascending',
    });
    const second = sort().getByRole('button', {
      name: 'Sort direction of Guest: Ascending',
    });

    expect(removers.map((button) => button.getAttribute('aria-label'))).toEqual(
      ['Remove the sort by Guest'],
    );
    expect([first, second].map((element) => isWritten(element))).toStrictEqual([
      true,
      false,
    ]);
    expect(
      [first, second].map((element) => [
        hasStylexStyle({ element, style: styles.direction }),
        hasStylexStyle({ element, style: styles.directionIcon }),
      ]),
    ).toStrictEqual([
      [true, false],
      [false, true],
    ]);
  });

  it('offers another line only once the first one has a column', () => {
    renderVisits();

    expect(values()).toStrictEqual(['']);
    expect(addButton()).toBeNull();

    pick({ line: 0, value: 'city' });

    expect(addButton()).not.toBeNull();
  });

  it('adds a line with the next free column and puts the focus on its list', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');

    expect(values()).toStrictEqual(['city', 'guest']);
    expect(guests()).toStrictEqual(['Cy', 'Di', 'Al', 'Bo']);
    expect(document.activeElement).toBe(
      sort().getByRole('combobox', { name: 'Then by' }),
    );
  });

  it('leaves the columns of earlier lines and the empty choice out of a later line', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');

    expect(choicesOf(0)).toStrictEqual(['', 'guest', 'city', 'nights']);
    expect(choicesOf(1)).toStrictEqual(['guest', 'nights']);
  });

  it('stops offering a line once every column is used', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');
    press('Add another sort');

    expect(values()).toStrictEqual(['city', 'guest', 'nights']);
    expect(addButton()).toBeNull();
  });

  it('changes one line and keeps the others', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');
    pick({ line: 1, value: 'nights' });

    expect(values()).toStrictEqual(['city', 'nights']);
    expect(guests()).toStrictEqual(['Cy', 'Di', 'Al', 'Bo']);

    press('Sort direction of Nights: Ascending');

    expect(values()).toStrictEqual(['city', 'nights']);
    expect(guests()).toStrictEqual(['Di', 'Cy', 'Bo', 'Al']);
  });

  it.each([
    { first: 'desc', second: 'asc' },
    { first: 'asc', second: 'desc' },
  ] as const)(
    'swaps two lines with their directions, $first and $second, when the first takes the column of the second',
    ({ first, second }) => {
      const names = { asc: 'Ascending', desc: 'Descending' };

      renderVisits({
        initialSorting: [
          { columnKey: 'city', direction: first },
          { columnKey: 'guest', direction: second },
        ],
      });
      pick({ line: 0, value: 'guest' });

      expect(values()).toStrictEqual(['guest', 'city']);
      expect(directions()).toStrictEqual([
        `Sort direction: ${names[second]}`,
        `Sort direction of City: ${names[first]}`,
      ]);
    },
  );

  it('removes a later line and puts the focus on the button that adds one', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');
    press('Remove the sort by Guest');

    expect(values()).toStrictEqual(['city']);
    expect(document.activeElement).toBe(addButton());
  });

  it('moves the next line up when the first is set to none, and leaves the focus alone', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');
    lists()[0]?.focus();
    pick({ line: 0, value: '' });

    expect(values()).toStrictEqual(['guest']);
    expect(document.activeElement).toBe(lists()[0]);
  });

  it('removes the first line of several with its button, and keeps the others', () => {
    renderVisits();
    pick({ line: 0, value: 'city' });
    press('Add another sort');
    press('Remove the sort by City');

    expect(values()).toStrictEqual(['guest']);
    expect(document.activeElement).toBe(lists()[0]);
  });

  it('clears the only line with its button, which has nothing to clear before', () => {
    renderVisits();
    const clear = sort().getByRole<HTMLButtonElement>('button', {
      hidden: true,
      name: 'Clear sorting',
    });

    expect(clear.disabled).toBe(true);

    pick({ line: 0, value: 'city' });
    expect(clear.disabled).toBe(false);

    press('Clear sorting');

    expect(values()).toStrictEqual(['']);
    expect(clear.disabled).toBe(true);
    expect(document.activeElement).toBe(lists()[0]);
  });

  it('brings the whole starting order back from the first line, with one line or several', () => {
    renderVisits({
      initialSorting: [
        { columnKey: 'nights', direction: 'desc' },
        { columnKey: 'guest', direction: 'asc' },
      ],
    });
    const name = 'Back to the starting order: Nights +1';
    const back = sort().getByRole<HTMLButtonElement>('button', {
      hidden: true,
      name,
    });

    expect(back.disabled).toBe(true);

    pick({ line: 0, value: 'city' });
    expect(values()).toStrictEqual(['city', 'guest']);
    expect(back.disabled).toBe(false);

    press(name);
    expect(values()).toStrictEqual(['nights', 'guest']);
    expect(guests()).toStrictEqual(['Di', 'Bo', 'Cy', 'Al']);
    expect(document.activeElement).toBe(lists()[0]);
    expect(back.disabled).toBe(true);

    press('Remove the sort by Guest');
    expect(values()).toStrictEqual(['nights']);

    press(name);
    expect(values()).toStrictEqual(['nights', 'guest']);
  });

  it('draws the round arrow on the first line only, and a × where there is no starting order', () => {
    renderVisits();
    const [cross] = signs();
    cleanup();

    renderVisits({
      initialSorting: [
        { columnKey: 'nights', direction: 'desc' },
        { columnKey: 'guest', direction: 'asc' },
      ],
    });
    const [first, second] = signs();

    expect(second).toBe(cross);
    expect(first).not.toBe(cross);
  });

  it('can remove a later line while the table is in its starting order', () => {
    renderVisits({
      initialSorting: [
        { columnKey: 'nights', direction: 'desc' },
        { columnKey: 'guest', direction: 'asc' },
      ],
    });

    expect(
      sort().getByRole<HTMLButtonElement>('button', {
        name: 'Remove the sort by Guest',
      }).disabled,
    ).toBe(false);
  });

  it('keeps the sort the table started with when a line is added to it', () => {
    renderVisits({
      initialSorting: [{ columnKey: 'nights', direction: 'desc' }],
    });
    press('Add another sort');

    expect(values()).toStrictEqual(['nights', 'guest']);
    expect(guests()).toStrictEqual(['Di', 'Bo', 'Cy', 'Al']);
  });

  it('has one line, which it can clear, in a table that sorts by one column', () => {
    renderVisits({ sortMode: 'single' });
    pick({ line: 0, value: 'city' });

    expect(values()).toStrictEqual(['city']);
    expect(addButton()).toBeNull();

    pick({ line: 0, value: '' });

    expect(values()).toStrictEqual(['']);
    expect(guests()).toStrictEqual(['Bo', 'Cy', 'Al', 'Di']);
  });
});
