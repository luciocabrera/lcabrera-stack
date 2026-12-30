// @vitest-environment jsdom
/**
 * The view, the sort signs and the quick actions in the "Display" tab of a table's settings.
 * jsdom lays nothing out, so a test names the width of the table itself.
 */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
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
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type {
  TableColumn,
  TableFeatures,
  TableQuickAction,
} from './Table.types';

import { Table } from './Table.component';

type OpenArgs = {
  readonly appActions?: readonly TableQuickAction[];
  readonly features?: TableFeatures;
  readonly quickActions?: readonly TableQuickAction[];
  readonly saved?: GlobalTableDisplayPreferences;
  readonly viewSwitchKey?: string;
  readonly width?: number;
};

type Order = { readonly id: string; readonly name: string };

const COLUMNS: readonly TableColumn<Order>[] = [
  { compact: 'title', isPrimaryKey: true, key: 'id', label: 'Id' },
  { isSortable: true, key: 'name', label: 'Name' },
];

const ROWS: readonly Order[] = [{ id: 'a', name: 'Alpha' }];

const ALL = { columnMenu: true, settings: true, toolbar: true };

const onPersist = vi.fn<(cookie: string) => void>();

const open = async ({
  appActions,
  features = ALL,
  quickActions,
  saved = {},
  viewSwitchKey = 'orders',
  width = 1200,
}: OpenArgs = {}) => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
  const content = (
    <GlobalSettingsProvider
      initialSettings={{ ...INITIAL_GLOBAL_SETTINGS, tableDisplay: saved }}
    >
      <TableDefaultsContext value={{ quickActions: appActions }}>
        <Table
          columns={COLUMNS}
          compactLayout='cards'
          features={features}
          layout='static'
          quickActions={quickActions}
          response={ROWS}
          viewSwitchKey={viewSwitchKey}
        />
      </TableDefaultsContext>
    </GlobalSettingsProvider>
  );
  const Stub = createRoutesStub([
    { Component: () => content, path: '/' },
    {
      action: async ({ request }) => {
        const form = await request.formData();
        const entries = form.get('entries');

        if (typeof entries !== 'string')
          throw new TypeError('Nothing is saved.');

        for (const { key, value } of JSON.parse(entries) as {
          readonly key: string;
          readonly value: string;
        }[])
          onPersist(`${key}=${encodeURIComponent(value)}`);

        return new Response(undefined, { status: 204 });
      },
      path: '/_action/persist-cookie',
    },
  ]);

  render(<Stub />);
};

const click = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

const pressGear = () =>
  click(screen.getByRole('button', { name: 'Table settings' }));

const openDisplay = async () => {
  await pressGear();
  await click(await screen.findByRole('tab', { name: 'Display' }));
};

const press = (name: string) => click(screen.getByRole('button', { name }));

const box = (name: string) =>
  screen.getByRole<HTMLInputElement>('checkbox', { name });

const actionBox = (name: string) =>
  within(
    screen.getByRole('group', { name: 'Quick actions' }),
  ).getByRole<HTMLInputElement>('checkbox', { name });

const view = (name: RegExp) =>
  within(
    screen.getByRole('radiogroup', { name: 'View' }),
  ).getByRole<HTMLInputElement>('radio', { name });

const queryAllSettings = () =>
  screen.queryByRole('button', { hidden: true, name: 'All settings' });

const readSaved = () =>
  getGlobalSettingsFromCookie({
    cookieString: onPersist.mock.lastCall?.[0],
    fallback: INITIAL_GLOBAL_SETTINGS,
  }).tableDisplay;

const SIGNS = 'Sort signs in the headers';

const SHOW = 'Show quick actions in the gear';

beforeAll(stubPopoverAndDialog);

beforeEach(() => {
  onPersist.mockReset();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      readonly disconnect = () => undefined;
      readonly observe = () => undefined;
      readonly unobserve = () => undefined;
    },
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('the settings button without quick actions', () => {
  it('opens the full settings at once', async () => {
    await open();
    const button = screen.getByRole('button', { name: 'Table settings' });

    expect(button.hasAttribute('popovertarget')).toBe(false);
    expect(button.hasAttribute('aria-expanded')).toBe(false);

    await pressGear();

    expect(await screen.findByRole('tab', { name: 'Sorting' })).toBeTruthy();
    expect(queryAllSettings()).toBeNull();
  });

  it('opens only what is there to pick in a table without the full settings', async () => {
    await open({ features: { columnMenu: true } });

    await pressGear();

    const tabs = await screen.findAllByRole('tab');

    expect(tabs.map((tab) => tab.textContent)).toStrictEqual(['Display']);
    expect(view(/^Adaptive/u).checked).toBe(true);
    expect(screen.queryByText('Column Widths')).toBeNull();
    expect(screen.queryByText('Density')).toBeNull();
  });
});

describe('the view and the sort signs in the settings', () => {
  it('change and are saved on Accept, not before', async () => {
    await open();
    await openDisplay();

    await click(view(/^Table/u));
    await click(box(SIGNS));

    expect(view(/^Table/u).checked).toBe(true);
    expect(onPersist).not.toHaveBeenCalled();

    await press('Accept');

    await waitFor(() => {
      expect(readSaved()).toMatchObject({
        sortSigns: { orders: 'hidden' },
        views: { orders: 'table' },
      });
    });
    await openDisplay();
    expect(view(/^Table/u).checked).toBe(true);
    expect(box(SIGNS).checked).toBe(false);
  });

  it('stay as they were on Cancel', async () => {
    await open();
    await openDisplay();
    await click(view(/^Cards/u));
    await click(box(SIGNS));
    await press('Cancel');
    await openDisplay();

    expect(view(/^Adaptive/u).checked).toBe(true);
    expect(box(SIGNS).checked).toBe(true);
    expect(onPersist).not.toHaveBeenCalled();
  });

  it('say that the signs are off once cards are picked', async () => {
    await open();
    await openDisplay();
    await waitFor(() => {
      expect(box(SIGNS).disabled).toBe(false);
    });

    await click(view(/^Cards/u));

    expect(box(SIGNS).disabled).toBe(true);
    expect(screen.getByText('Cards have no headers')).toBeTruthy();
  });

  it('offer no view where only cards fit', async () => {
    await open({ width: 479 });
    await openDisplay();

    await waitFor(() => {
      expect(screen.queryByRole('radiogroup', { name: 'View' })).toBeNull();
    });
    expect(box(SHOW)).toBeTruthy();
  });

  it('offer the view from the width where a table fits', async () => {
    await open({ width: 480 });
    await openDisplay();

    await waitFor(() => {
      expect(view(/^Adaptive/u)).toBeTruthy();
    });
  });
});

describe('the quick actions of a table', () => {
  it('are off at first, and all on with one press', async () => {
    await open();
    await openDisplay();

    expect(box(SHOW).checked).toBe(false);
    expect(screen.queryByRole('group', { name: 'Quick actions' })).toBeNull();

    await click(box(SHOW));

    expect(actionBox('View').checked).toBe(true);
    expect(actionBox(SIGNS).checked).toBe(true);
  });

  it('show only the picked ones in the menu, after Accept', async () => {
    await open();
    await openDisplay();
    await click(box(SHOW));
    await click(actionBox(SIGNS));

    expect(document.activeElement).not.toBe(box(SHOW));

    await press('Accept');

    await waitFor(() => {
      expect(readSaved().quickActions).toStrictEqual({ orders: ['view'] });
    });
    await pressGear();

    expect(screen.getAllByRole('radio', { hidden: true })).toHaveLength(3);
    expect(screen.queryByRole('checkbox', { hidden: true })).toBeNull();
    expect(queryAllSettings()).not.toBeNull();
  });

  it('are off again once the last one is left out', async () => {
    await open({ saved: { quickActions: { orders: ['view'] } } });
    await pressGear();
    await click(queryAllSettings() as HTMLElement);
    await click(await screen.findByRole('tab', { name: 'Display' }));

    await click(actionBox('View'));

    expect(box(SHOW).checked).toBe(false);
    expect(document.activeElement).toBe(box(SHOW));

    await press('Accept');
    await waitFor(() => {
      expect(readSaved().quickActions).toStrictEqual({});
    });
    await pressGear();
    expect(queryAllSettings()).toBeNull();
  });

  it.each([
    { appActions: ['view'], isMenu: true, what: 'the app' },
    { isMenu: true, quickActions: ['view'], what: 'the table' },
    {
      appActions: ['view'],
      isMenu: false,
      quickActions: [],
      what: 'the table before the app',
    },
    {
      isMenu: false,
      quickActions: ['view'],
      saved: { quickActions: { orders: [] } },
      what: 'the reader before the table',
    },
    {
      isMenu: false,
      saved: {},
      viewSwitchKey: 'toString',
      what: 'nobody, for a key that every object has',
    },
  ] as const)('start as $what says', async ({ isMenu, ...args }) => {
    await open(args);

    await pressGear();

    expect(queryAllSettings() !== null).toBe(isMenu);
  });

  it('are saved as off where the app turns them on', async () => {
    await open({ appActions: ['view'] });
    await pressGear();
    await click(queryAllSettings() as HTMLElement);
    await click(await screen.findByRole('tab', { name: 'Display' }));
    await click(box(SHOW));
    await press('Accept');

    await waitFor(() => {
      expect(readSaved().quickActions).toStrictEqual({ orders: [] });
    });
  });
});
