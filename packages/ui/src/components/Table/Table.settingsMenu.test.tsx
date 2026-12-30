// @vitest-environment jsdom
/**
 * What the settings button of a table opens: the full settings at once, or the small menu once there are quick actions.
 * jsdom lays nothing out, so a test names the width of the table itself.
 */

import * as stylex from '@stylexjs/stylex';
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

import { styles as textStyles } from '#ui/components/Text/Text.stylex';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type {
  TableColumn,
  TableFeatures,
  TableQuickAction,
  TableViewMode,
} from './Table.types';

import { Table } from './Table.component';

type OpenArgs = {
  readonly features?: TableFeatures;
  readonly hasCards?: boolean;
  readonly isHidden?: boolean;
  readonly quickActions?: readonly TableQuickAction[];
  readonly view?: TableViewMode;
  readonly width?: number;
};

type Order = {
  readonly city: string;
  readonly id: string;
  readonly name: string;
};

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    [
      '/src/components/Table/TableSettingsMenu/*.stylex.ts',
      '/src/components/Table/TableBase/tableCards.stylex.ts',
    ],
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const readHeader = await createStylexDeclarationReader(
  import.meta.glob<string>(
    '/src/components/Table/TableHeaderCell/*.stylex.ts',
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const referenceStyles = stylex.create({ hidden: { visibility: 'hidden' } });

const COLUMNS: readonly TableColumn<Order>[] = [
  { compact: 'title', isPrimaryKey: true, key: 'id', label: 'Id' },
  { isSortable: true, key: 'name', label: 'Name' },
  { key: 'city', label: 'City' },
];

const ROWS: readonly Order[] = [{ city: 'Lugo', id: 'a', name: 'Alpha' }];

const ALL = { columnMenu: true, settings: true, toolbar: true };

const setWidth = (width: number) => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
};

const open = ({
  features = ALL,
  hasCards = true,
  isHidden = false,
  quickActions = ['view', 'sortSigns'],
  view,
  width = 1200,
}: OpenArgs = {}) => {
  setWidth(width);
  const table = hasCards ? (
    <Table
      columns={COLUMNS}
      compactLayout='cards'
      features={features}
      layout='static'
      quickActions={quickActions}
      response={ROWS}
      viewMode={view}
      viewSwitchKey='orders'
    />
  ) : (
    <Table
      columns={COLUMNS}
      features={features}
      layout='static'
      quickActions={quickActions}
      response={ROWS}
    />
  );
  const content = (
    <GlobalSettingsProvider
      initialSettings={{
        ...INITIAL_GLOBAL_SETTINGS,
        tableDisplay: isHidden ? { sortSigns: { orders: 'hidden' } } : {},
      }}
    >
      {table}
    </GlobalSettingsProvider>
  );
  const Stub = createRoutesStub([
    { Component: () => content, path: '/' },
    {
      action: () => new Response(undefined, { status: 204 }),
      path: '/_action/persist-cookie',
    },
  ]);

  render(<Stub />);
};

const press = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
  });
};

const queryViews = () =>
  screen.queryByRole('radiogroup', { hidden: true, name: 'View' });

const signs = () =>
  screen.getByRole<HTMLInputElement>('checkbox', {
    hidden: true,
    name: 'Sort signs in the headers',
  });

beforeAll(stubPopoverAndDialog);

beforeEach(() => {
  stubResizeObserver();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('the settings button of a table', () => {
  it('opens the menu, and the full settings from its last line', async () => {
    open();

    await press();

    expect(screen.getAllByRole('radio', { hidden: true })).toHaveLength(3);
    expect(screen.queryByRole('tab')).toBeNull();

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { hidden: true, name: 'All settings' }),
      );
    });

    expect(await screen.findByRole('tab', { name: 'Sorting' })).toBeTruthy();
    expect(
      screen.queryByRole('button', { hidden: true, name: 'All settings' }),
    ).toBeNull();
  });

  it('names its menu, and says whether it is open', async () => {
    open();
    const button = screen.getByRole('button', { name: 'Table settings' });
    const target = button.getAttribute('popovertarget') ?? '';

    expect(document.querySelector(`#${CSS.escape(target)}`)).not.toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('false');

    await press();

    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it.each([
    { quickActions: ['view'], watched: 1 },
    { quickActions: [], watched: 0 },
  ] as const)(
    'watches the place of $watched menus with $quickActions',
    ({ quickActions, watched }) => {
      const observed: Element[] = [];
      vi.stubGlobal(
        'ResizeObserver',
        class {
          readonly disconnect = vi.fn();
          readonly observe = (element: Element) => {
            observed.push(element);
          };
        },
      );
      open({ quickActions });

      expect(
        observed.filter((element) => element.matches('dialog[popover]')),
      ).toHaveLength(watched);
    },
  );

  it('offers no quick actions in a table that has none', async () => {
    open({ hasCards: false });
    await press();
    await act(async () => {
      fireEvent.click(await screen.findByRole('tab', { name: 'Display' }));
    });

    expect(screen.queryByText('Quick actions')).toBeNull();
  });

  it('closes the full settings while they are open', async () => {
    open();
    await press();
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { hidden: true, name: 'All settings' }),
      );
    });
    await screen.findByRole('tab', { name: 'Sorting' });

    await press();

    expect(queryViews()).toBeNull();
    await waitFor(() => {
      expect(screen.queryByRole('tab', { name: 'Sorting' })).toBeNull();
    });
  });

  it('opens the full settings at once where only cards fit', async () => {
    open({ width: 479 });
    const button = screen.getByRole('button', { name: 'Table settings' });

    await act(async () => {
      expect(fireEvent.click(button)).toBe(false);
    });

    expect(await screen.findByRole('tab', { name: 'Sorting' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'All settings' })).toBeNull();
  });

  it('opens the full settings at once where there is nothing to pick', async () => {
    open({ features: { settings: true, toolbar: true }, hasCards: false });

    await press();

    expect(await screen.findByRole('tab', { name: 'Sorting' })).toBeTruthy();
  });

  it('ends with the way to the settings also in a table that has only the view to pick', async () => {
    open({ features: { columnMenu: true } });

    await press();

    expect(screen.getAllByRole('radio', { hidden: true })).toHaveLength(3);
    expect(
      screen.getByRole('button', { hidden: true, name: 'All settings' }),
    ).toBeTruthy();
  });

  it('is not there without a view to pick and without settings', () => {
    open({ features: { columnMenu: true, toolbar: true }, hasCards: false });

    expect(screen.queryByRole('button', { name: 'Table settings' })).toBeNull();
  });
});

describe('the room for the button in the corner of the header', () => {
  it.each([
    { expected: ['', '', '2.75rem'], features: {} },
    { expected: ['', '', ''], features: { toolbar: true } },
  ])('is $expected with $features', ({ expected, features }) => {
    open({ features });

    expect(
      screen
        .getAllByRole('columnheader')
        .map(
          (element) =>
            readHeader({ element, property: 'padding-inline-end' }) ?? '',
        ),
    ).toStrictEqual(expected);
    expect(
      screen
        .getAllByTestId('table-header-label')
        .map((element) => readHeader({ element, property: 'contain' }) ?? ''),
    ).toStrictEqual(expected.map((room) => (room === '' ? 'inline-size' : '')));
  });
});

describe('the sort signs in the settings menu', () => {
  it('can be turned off and on again', async () => {
    open();
    await press();

    expect(signs().checked).toBe(true);

    fireEvent.click(signs());
    expect(signs().checked).toBe(false);

    fireEvent.click(signs());
    expect(signs().checked).toBe(true);
  });

  it('are off where the reader turned them off before', async () => {
    open({ isHidden: true });
    await press();

    expect(signs().checked).toBe(false);
  });

  it('are not offered where the app has none', async () => {
    open({ features: { ...ALL, sortSign: false } });
    await press();

    expect(screen.queryByRole('checkbox', { hidden: true })).toBeNull();
  });
});

describe('what the settings menu shows', () => {
  it.each([
    { features: ALL, hasCards: true, lines: 2 },
    { features: { columnMenu: true, toolbar: true }, hasCards: true, lines: 2 },
    { features: { settings: true, toolbar: true }, hasCards: true, lines: 1 },
    { features: { toolbar: true }, hasCards: true, lines: 1 },
  ])(
    'has $lines lines between its parts with $features',
    async ({ features, hasCards, lines }) => {
      open({ features, hasCards });

      await press();

      expect(queryViews()).not.toBeNull();
      expect(screen.queryAllByRole('separator', { hidden: true })).toHaveLength(
        lines,
      );
    },
  );

  it.each([
    { expected: true, view: 'cards', width: 1200 },
    { expected: true, view: 'adaptive', width: 639 },
    { expected: false, view: 'adaptive', width: 640 },
    { expected: false, view: 'table', width: 500 },
  ] as const)(
    'says the signs are off in cards: $expected for $view at $width',
    async ({ expected, view, width }) => {
      open({ features: { columnMenu: true }, view, width });

      await press();

      expect(signs().disabled).toBe(expected);
      expect(
        read({
          element: signs().closest('label') as HTMLElement,
          property: 'cursor',
        }),
      ).toBe(expected ? 'not-allowed' : 'pointer');
      expect(
        hasStylexStyle({
          element: screen.getByText('Sort signs in the headers'),
          style: textStyles.tone.tertiary,
        }),
      ).toBe(expected);
      expect(
        hasStylexStyle({
          element: screen.getByText('Cards have no headers'),
          style: referenceStyles.hidden,
        }),
      ).toBe(!expected);
      expect(signs().hasAttribute('aria-describedby')).toBe(expected);
    },
  );

  it('has one list to sort the cards by, and none in a table without cards', () => {
    open({ features: { columnMenu: true } });

    expect(
      within(screen.getByTestId('table-corner-bar')).getAllByLabelText(
        'Sort by',
      ),
    ).toHaveLength(1);
    expect(screen.getAllByLabelText('Sort by')).toHaveLength(1);

    cleanup();
    open({ features: { columnMenu: true }, hasCards: false });

    expect(screen.queryAllByLabelText('Sort by')).toHaveLength(0);
    expect(screen.queryByTestId('table-corner-bar')).toBeNull();
  });

  it.each([
    { display: 'none', features: { toolbar: true } },
    { display: undefined, features: { settings: true, toolbar: true } },
  ])(
    'has display $display on a phone with $features',
    ({ display, features }) => {
      open({ features });
      const box = screen.getByRole('button', { name: 'Table settings' })
        .parentElement as HTMLElement;

      expect(
        read({
          condition: '@container table-box (width < 30rem)',
          element: box,
          property: 'display',
        }),
      ).toBe(display);
    },
  );
});
