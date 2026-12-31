// @vitest-environment jsdom
/**
 * The three views of a static table with cards, and the control a reader picks one with.
 * jsdom evaluates no container query, so a view is read from the font size that decides the query; what a browser makes of it is asserted by `e2e/table-view-switch.spec.ts` in the showcase.
 */

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { getGlobalSettingsFromCookie } from '#ui/utils/globalSettings';
import { createPersistCookieRoute } from '#ui/utils/tests/createPersistCookieRoute.util';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type {
  TableActiveFilterChips,
  TableColumn,
  TableCompactBelow,
  TableFeatures,
  TableProps,
  TableViewMode,
} from './Table.types';

import { Table } from './Table.component';

type Order = { readonly id: string; readonly name: string };

type OrdersArgs = {
  readonly activeFilterChips?: TableActiveFilterChips;
  readonly compactBelow?: TableCompactBelow;
  readonly features?: TableFeatures;
  readonly title?: string;
  readonly viewMode?: TableViewMode;
  readonly viewSwitchKey?: string;
};

type StubArgs = {
  readonly children: ReactNode;
  readonly onPersist?: (cookie: string) => void;
  readonly views?: Readonly<Record<string, TableViewMode>>;
};

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    '/src/components/Table/TableStaticContent/*.stylex.ts',
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const COLUMNS: readonly TableColumn<Order>[] = [
  { compact: 'title', isPrimaryKey: true, key: 'id', label: 'Id' },
  {
    key: 'name',
    label: 'Name',
    render: ({ name }) => (
      <>
        <input aria-label={`Note ${name}`} defaultValue='' />
        <input aria-label={`Done ${name}`} type='checkbox' />
      </>
    ),
  },
];

const ROWS: readonly Order[] = [
  { id: 'b', name: 'Beta' },
  { id: 'a', name: 'Alpha' },
];

const orders = ({ features, title = 'Orders', ...view }: OrdersArgs = {}) => (
  <Table
    columns={COLUMNS}
    compactBelow='48rem'
    compactLayout='cards'
    features={features}
    layout='static'
    quickActions={['view']}
    response={ROWS}
    title={title}
    {...view}
  />
);

const OrdersWithChips = () => {
  const [compactBelow, setCompactBelow] = useState<TableCompactBelow>('48rem');
  const [title, setTitle] = useState('Orders');

  return (
    <>
      <button
        onClick={() => {
          setTitle('Repairs');
        }}
        type='button'
      >
        Draw again
      </button>
      <button
        onClick={() => {
          setCompactBelow('64rem');
        }}
        type='button'
      >
        Cards sooner
      </button>
      {orders({
        activeFilterChips: 'all',
        compactBelow,
        title,
        viewSwitchKey: 'orders',
      })}
    </>
  );
};

const chipLine = () => screen.getByTestId('table-active-filters');

const stub = ({ children, onPersist, views }: StubArgs) => {
  const content = (
    <GlobalSettingsProvider
      initialSettings={{ ...INITIAL_GLOBAL_SETTINGS, tableDisplay: { views } }}
    >
      {children}
    </GlobalSettingsProvider>
  );
  const Stub = createRoutesStub([
    { Component: () => content, path: '/' },
    createPersistCookieRoute({ onPersist }),
  ]);

  return <Stub />;
};

const sizeOf = (title: string) => {
  const element = screen.getByRole('table', { name: title }).parentElement;

  if (element === null) throw new Error(`${title} has no scroll box`);

  return read({ element, property: 'font-size' });
};

const buttons = () =>
  screen.queryAllByRole('button', { name: 'Table settings' });

const option = (value: TableViewMode) => {
  const radio = screen
    .getAllByRole<HTMLInputElement>('radio', { hidden: true })
    .find((candidate) => candidate.value === value);

  if (radio === undefined) throw new Error(`No view ${value}`);

  return radio;
};

const openMenu = (index = 0) => {
  fireEvent.click(buttons()[index] as HTMLElement);
};

const pick = (value: TableViewMode) => {
  fireEvent.click(option(value));
};

beforeAll(stubPopoverAndDialog);

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1200);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('the view of a table with cards', () => {
  it.each([
    { size: '3rem', viewMode: undefined },
    { size: '3rem', viewMode: 'adaptive' },
    { size: '1000rem', viewMode: 'cards' },
    { size: '1.875rem', viewMode: 'table' },
  ] as const)('is $viewMode with no control', ({ size, viewMode }) => {
    render(orders({ viewMode }));

    expect(sizeOf('Orders')).toBe(size);
    expect(buttons()).toHaveLength(0);
  });

  it('ignores a saved choice when the reader has no control', () => {
    render(stub({ children: orders(), views: { orders: 'table' } }));

    expect(sizeOf('Orders')).toBe('3rem');
  });

  it('is not read from what an object inherits', () => {
    render(
      stub({ children: orders({ viewSwitchKey: 'toString' }), views: {} }),
    );

    expect(sizeOf('Orders')).toBe('3rem');
    openMenu();
    expect(option('adaptive').checked).toBe(true);
  });

  it('is refused in the virtual layout', () => {
    expectTypeOf<{
      readonly columns: readonly TableColumn<Order>[];
      readonly response: readonly Order[];
      readonly viewSwitchKey: string;
    }>().not.toExtend<TableProps<Order, readonly Order[]>>();
  });
});

describe('the control for the view', () => {
  it.each([undefined, { toolbar: true }])(
    'is there once, with features %o',
    (features) => {
      render(stub({ children: orders({ features, viewSwitchKey: 'orders' }) }));

      expect(buttons()).toHaveLength(1);
      openMenu();
      expect(option('adaptive').checked).toBe(true);
      expect(
        within(screen.getByRole('radiogroup', { hidden: true, name: 'View' }))
          .getAllByRole<HTMLInputElement>('radio', { hidden: true })
          .map(({ value }) => value),
      ).toStrictEqual(['adaptive', 'table', 'cards']);
    },
  );

  it('changes only its own table', () => {
    render(
      stub({
        children: (
          <>
            {orders({ title: 'Visits', viewSwitchKey: 'visits' })}
            {orders({ title: 'Invoices', viewSwitchKey: 'invoices' })}
          </>
        ),
      }),
    );

    openMenu();
    pick('table');

    expect(sizeOf('Visits')).toBe('1.875rem');
    expect(sizeOf('Invoices')).toBe('3rem');
  });

  it('works without an app that holds the settings, and leaves the settings cookie alone', async () => {
    const onPersist = vi.fn(() => new Response(undefined, { status: 204 }));
    const table = orders({ viewSwitchKey: 'orders' });
    const Stub = createRoutesStub([
      { Component: () => table, path: '/' },
      { action: onPersist, path: '/_action/persist-cookie' },
    ]);
    render(<Stub />);

    openMenu();
    pick('cards');
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 50);
      });
    });

    expect(sizeOf('Orders')).toBe('1000rem');
    expect(onPersist).not.toHaveBeenCalled();
  });

  it('keeps the elements of the rows, what is typed in them and the focus', () => {
    render(stub({ children: orders({ viewSwitchKey: 'orders' }) }));
    const note = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'Note Beta',
    });
    const box = screen.getByRole<HTMLInputElement>('checkbox', {
      name: 'Done Beta',
    });
    const [button] = buttons();

    fireEvent.change(note, { target: { value: 'typed' } });
    fireEvent.click(box);
    openMenu();

    for (const view of ['cards', 'table', 'adaptive'] as const) {
      pick(view);

      expect(screen.getByRole('textbox', { name: 'Note Beta' })).toBe(note);
      expect(note.value).toBe('typed');
      expect(box.isConnected && box.checked).toBe(true);
      expect(buttons()[0]).toBe(button);
    }
  });

  it('draws the line of chips anew when the width under which cards show changes, and only then', () => {
    render(stub({ children: <OrdersWithChips /> }));
    const first = chipLine();

    fireEvent.click(screen.getByRole('button', { name: 'Draw again' }));
    openMenu();
    expect(chipLine()).toBe(first);

    pick('table');
    const second = chipLine();
    expect(second).not.toBe(first);

    pick('adaptive');
    const third = chipLine();
    fireEvent.click(screen.getByRole('button', { name: 'Cards sooner' }));
    expect(chipLine()).not.toBe(third);
  });

  it('saves a choice, and forgets it when the reader goes back to the view of the table', async () => {
    const onPersist = vi.fn<(cookie: string) => void>();
    render(
      stub({
        children: orders({ viewMode: 'cards', viewSwitchKey: 'orders' }),
        onPersist,
      }),
    );
    const readSaved = () =>
      getGlobalSettingsFromCookie({
        cookieString: onPersist.mock.lastCall?.[0],
        fallback: INITIAL_GLOBAL_SETTINGS,
      }).tableDisplay.views;

    openMenu();
    pick('table');
    await waitFor(() => {
      expect(readSaved()).toStrictEqual({ orders: 'table' });
    });

    pick('cards');
    await waitFor(() => {
      expect(readSaved()).toStrictEqual({});
    });
    expect(sizeOf('Orders')).toBe('1000rem');
  });

  it('is in the markup of the server with the saved choice', () => {
    renderServerMarkup(
      stub({
        children: orders({ viewSwitchKey: 'orders' }),
        views: { orders: 'table' },
      }),
    );

    expect(buttons()).toHaveLength(1);
    expect(sizeOf('Orders')).toBe('1.875rem');
  });
});
