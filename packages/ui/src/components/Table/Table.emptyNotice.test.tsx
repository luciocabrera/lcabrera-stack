// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { TableColumn, TableEmptyNotice } from './Table.types';

import { Table } from './Table.component';

type Boat = { readonly day: string; readonly name: string };

type BoatsProps = {
  readonly emptyNotice?: TableEmptyNotice;
  readonly look?: keyof typeof LOOKS;
  readonly rows?: readonly Boat[];
};

const COLUMNS: readonly TableColumn<Boat>[] = [
  { dataType: 'string', key: 'name', label: 'Name' },
  { dataType: 'string', key: 'day', label: 'Day' },
];

const BOATS: readonly Boat[] = [
  { day: 'Monday', name: 'Ada' },
  { day: 'Tuesday', name: 'Bea' },
];

const LOOKS = {
  cards: { compactLayout: 'cards', layout: 'static' },
  static: { layout: 'static' },
  virtual: { layout: 'virtual' },
} as const;

const showAll = vi.fn();

const NOTICE: TableEmptyNotice = {
  actions: [
    { id: 'all', label: 'Show all boats', onSelect: showAll },
    { id: 'add', label: 'Add a boat', onSelect: vi.fn() },
  ],
  message: 'No boat sails on Sunday.',
  title: 'No boats for “Sunday”',
};

const Boats = ({ emptyNotice, look = 'static', rows = [] }: BoatsProps) => (
  <Table<Boat, unknown>
    columns={COLUMNS}
    emptyNotice={emptyNotice}
    features={{ settings: true, toolbar: true }}
    quickFilters={[{ columnKey: 'name' }]}
    response={rows}
    title='Boats'
    {...LOOKS[look]}
  />
);

const emptyState = () => {
  const heading = screen.getByRole('heading', { level: 3 });
  const cell = heading.closest('td');
  if (cell === null) throw new Error('The table is not empty.');

  return {
    buttons: within(cell)
      .queryAllByRole('button')
      .map(({ textContent }) => textContent),
    message: heading.nextElementSibling?.textContent,
    title: heading.textContent,
  };
};

const press = async (name: string) => {
  await act(async () => {
    const button = screen.getByRole('button', { name });
    button.focus();
    fireEvent.click(button);
    await Promise.resolve();
  });
};

const search = (value: string) => {
  const box = screen.getByRole('searchbox', { name: 'Name' });
  fireEvent.change(box, { target: { value } });
  fireEvent.keyDown(box, { key: 'Enter' });
};

beforeAll(() => {
  stubPopoverAndDialog();
});

beforeEach(() => {
  stubResizeObserver();
  showAll.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('emptyNotice', () => {
  it.each(['static', 'cards', 'virtual'] as const)(
    'gives the empty table its title, message and buttons: %s',
    async (look) => {
      render(<Boats emptyNotice={NOTICE} look={look} />);

      expect(emptyState()).toStrictEqual({
        buttons: ['Show all boats', 'Add a boat'],
        message: 'No boat sails on Sunday.',
        title: 'No boats for “Sunday”',
      });
      expect(
        ['Show all boats', 'Add a boat'].map((name) =>
          hasStylexStyle({
            element: screen.getByRole('button', { name }),
            style: buttonStyles.variant.primary,
          }),
        ),
      ).toStrictEqual([true, false]);

      await press('Show all boats');
      expect(showAll).toHaveBeenCalledTimes(1);
    },
  );

  it.each(['static', 'cards', 'virtual'] as const)(
    'keeps the header and a pinned settings panel when the rows go: %s',
    async (look) => {
      const { rerender } = render(
        <Boats emptyNotice={NOTICE} look={look} rows={BOATS} />,
      );
      await press('Table settings');
      await press('Pin drawer');
      const panel = screen.getByRole('complementary');
      const headers = screen.getAllByRole('columnheader', { hidden: true });

      rerender(<Boats emptyNotice={NOTICE} look={look} />);

      expect(
        screen.queryByRole('heading', { name: 'No boats for “Sunday”' }),
      ).not.toBeNull();
      expect(screen.getByRole('complementary')).toBe(panel);
      expect(
        screen.getAllByRole('columnheader', { hidden: true }),
      ).toStrictEqual(headers);
    },
  );

  it('gives way to a search of the table itself', () => {
    render(<Boats emptyNotice={NOTICE} rows={BOATS} />);

    search('zzz');

    expect(emptyState()).toStrictEqual({
      buttons: ['Clear search'],
      message: 'Check the spelling, or clear the search.',
      title: 'No results for “zzz”',
    });
  });

  it('moves the focus to the search box when its button brings the rows back', async () => {
    const { rerender } = render(<Boats emptyNotice={NOTICE} />);
    await press('Show all boats');

    rerender(<Boats emptyNotice={NOTICE} rows={BOATS} />);

    expect(document.activeElement).toBe(
      screen.getByRole('searchbox', { name: 'Name' }),
    );
  });

  it.each([
    { emptyNotice: undefined, name: 'no notice' },
    { emptyNotice: {}, name: 'an empty notice' },
    { emptyNotice: { actions: [] }, name: 'no actions' },
  ])('keeps the text of an empty table with $name', ({ emptyNotice }) => {
    render(<Boats emptyNotice={emptyNotice} />);

    const { buttons, message } = emptyState();

    expect(buttons).toStrictEqual([]);
    expect(message).toMatch(/There are no records to show/);
  });
});
