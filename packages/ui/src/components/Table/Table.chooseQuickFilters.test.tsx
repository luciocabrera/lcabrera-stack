// @vitest-environment jsdom
/** The reader's own choice of the filters in the bar, in the "Filters" tab of a table's settings. */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { GlobalTableDisplayPreferences } from '#ui/types/globalSettings.types';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { TableDefaultsContext } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.context';
import { getGlobalSettingsFromCookie } from '#ui/utils/globalSettings';
import { createPersistCookieRoute } from '#ui/utils/tests/createPersistCookieRoute.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { TableColumn, TableQuickFilter } from './Table.types';

import { Table } from './Table.component';

type OpenArgs = {
  readonly canChooseInApp?: boolean;
  readonly canChooseQuickFilters?: boolean;
  readonly columns?: readonly TableColumn<Visit>[];
  readonly quickFilters?: readonly TableQuickFilter<Visit>[];
  readonly saved?: GlobalTableDisplayPreferences['quickFilters'];
};

type Visit = {
  readonly city: string;
  readonly guest: string;
  readonly id: string;
  readonly paid: boolean;
};

const COLUMNS: readonly TableColumn<Visit>[] = [
  { isFilterable: false, isPrimaryKey: true, key: 'id', label: 'Id' },
  { key: 'guest', label: 'Guest' },
  { dataType: 'boolean', key: 'paid', label: 'Paid' },
  { key: 'city', label: 'City' },
];

const ROWS: readonly Visit[] = [
  { city: 'Vigo', guest: 'Ana', id: 'a', paid: true },
  { city: 'Lugo', guest: 'Leo', id: 'b', paid: false },
];

const onPersist = vi.fn<(cookie: string) => void>();

const open = ({
  canChooseInApp,
  canChooseQuickFilters,
  columns = COLUMNS,
  quickFilters = [{ columnKey: 'guest' }, { columnKey: 'paid' }],
  saved,
}: OpenArgs = {}) => {
  const content = (
    <GlobalSettingsProvider
      initialSettings={{
        ...INITIAL_GLOBAL_SETTINGS,
        tableDisplay: { quickFilters: saved },
      }}
    >
      <TableDefaultsContext value={{ canChooseQuickFilters: canChooseInApp }}>
        <Table
          canChooseQuickFilters={canChooseQuickFilters}
          columns={columns}
          compactLayout='cards'
          features={{ settings: true, toolbar: true }}
          layout='static'
          quickFilters={quickFilters}
          response={ROWS}
          viewSwitchKey='visits'
        />
      </TableDefaultsContext>
    </GlobalSettingsProvider>
  );
  const Stub = createRoutesStub([
    { Component: () => content, path: '/' },
    createPersistCookieRoute({ onPersist }),
  ]);

  render(<Stub />);
};

const click = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

const press = (name: string) => click(screen.getByRole('button', { name }));

const openFilters = async () => {
  await press('Table settings');
  await click(await screen.findByRole('tab', { name: 'Filters' }));
};

const readBar = () =>
  [
    ...document.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
      'search :is(input, select)',
    ),
  ].map(({ labels }) => labels?.[0]?.textContent);

const filterSwitch = (name: string) =>
  screen.getByRole<HTMLInputElement>('switch', { name: `Show ${name}` });

const readList = () =>
  screen
    .getAllByRole('switch', { name: /^Show / })
    .map((box) => (box as HTMLInputElement).checked);

const readSaved = () =>
  getGlobalSettingsFromCookie({
    cookieString: onPersist.mock.lastCall?.[0],
    fallback: INITIAL_GLOBAL_SETTINGS,
  }).tableDisplay.quickFilters;

beforeAll(stubPopoverAndDialog);

beforeEach(() => {
  onPersist.mockReset();
  stubResizeObserver();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('choosing the filters in the bar', () => {
  it('changes the bar once, on Accept, and saves the choice', async () => {
    open();
    expect(readBar()).toStrictEqual(['Guest', 'Paid']);

    await openFilters();

    expect(screen.getByText('Filters in the Bar (2/3)')).toBeTruthy();
    expect(filterSwitch('Guest').disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Move Guest up' })).toBeNull();

    await click(filterSwitch('City'));
    await press('Move City up');

    expect(screen.getByText('Filters in the Bar (3/3)')).toBeTruthy();
    expect(readBar()).toStrictEqual(['Guest', 'Paid']);

    await press('Accept');

    await waitFor(() => {
      expect(readSaved()).toStrictEqual({ visits: ['city', 'paid'] });
    });
    expect(readBar()).toStrictEqual(['Guest', 'City', 'Paid']);
  });

  it('leaves the bar alone on Cancel', async () => {
    open();
    await openFilters();
    await click(filterSwitch('Paid'));
    await press('Cancel');

    expect(readBar()).toStrictEqual(['Guest', 'Paid']);
    expect(onPersist).not.toHaveBeenCalled();
  });

  it('goes back to the bar of the app', async () => {
    open({ saved: { visits: ['city'] } });
    expect(readBar()).toStrictEqual(['Guest', 'City']);

    await openFilters();
    expect(readList()).toStrictEqual([true, true, false]);
    await press('Reset Filter Bar');
    await press('Accept');

    await waitFor(() => {
      expect(readSaved()).toStrictEqual({});
    });
    expect(readBar()).toStrictEqual(['Guest', 'Paid']);
  });

  it('names a filter that leaves the bar while it is on', async () => {
    open();
    fireEvent.change(screen.getByRole('combobox', { name: 'Paid' }), {
      target: { value: '0' },
    });
    await openFilters();
    await click(filterSwitch('Paid'));
    await press('Accept');

    expect(
      await screen.findByRole('button', { name: /Paid: True/ }),
    ).toBeTruthy();
    expect(readBar()).toStrictEqual(['Guest']);
  });

  it.each([
    { args: { canChooseQuickFilters: false }, what: 'the table' },
    { args: { canChooseInApp: false }, what: 'the app' },
  ])('offers no choice where $what turns it off', async ({ args }) => {
    open({ ...args, saved: { visits: ['city'] } });

    expect(readBar()).toStrictEqual(['Guest', 'Paid']);
    await openFilters();
    expect(screen.queryByText(/Filters in the Bar/)).toBeNull();
  });

  it('lets the table go before the app', () => {
    open({
      canChooseInApp: false,
      canChooseQuickFilters: true,
      saved: { visits: ['city'] },
    });

    expect(readBar()).toStrictEqual(['Guest', 'City']);
  });

  it('offers no choice in a table without a bar', async () => {
    open({ quickFilters: [] });
    await openFilters();

    expect(screen.queryByText(/Filters in the Bar/)).toBeNull();
  });

  it('offers no choice when the search box is all there is', async () => {
    open({ columns: COLUMNS.slice(0, 2) });
    expect(readBar()).toStrictEqual(['Guest']);
    await openFilters();

    expect(screen.queryByText(/Filters in the Bar/)).toBeNull();
  });
});
