// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { TablePersistence } from './contexts/TableConfig/TableConfigContext.types';
import type { TableMetaState } from './Table.types';

import { FiltersDataProvider } from './contexts/FiltersData';
import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from './contexts/TableConfig/TablePersistenceContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';
import { unmeasuredPanelStyles } from './TableDrawersSection/unmeasuredPanel.stylex';

const WIDE = 1200;
const NARROW = 390;
const DEVICE = { width: WIDE };

const COLUMNS = [
  { dataType: 'string', key: 'reference', label: 'Reference' },
] as const;

const LAYOUTS = [
  { layout: 'static', shouldFillHeight: false },
  { layout: 'static', shouldFillHeight: true },
  { layout: 'virtual', shouldFillHeight: false },
] as const;

const PANELS = LAYOUTS.flatMap((layout) => [
  { ...layout, opened: 'table' as const },
  { ...layout, opened: 'column' as const },
]);

const observer = { resize: () => {} };

beforeEach(() => {
  stubPopoverAndDialog();
  observer.resize = stubResizeObserver().resize;
  DEVICE.width = WIDE;
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
    () => DEVICE.width,
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const press = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

const resizeTo = (width: number) => {
  DEVICE.width = width;
  observer.resize();
};

const openPanel = async (opened: 'column' | 'table') => {
  if (opened === 'table') {
    await press(screen.getByRole('button', { name: 'Table settings' }));

    return;
  }

  await press(screen.getByRole('button', { name: 'Reference column actions' }));
  await press(screen.getByText('Manage Column'));
};

const renderTable = (args: (typeof LAYOUTS)[number]) =>
  render(
    <Table
      {...args}
      columns={COLUMNS}
      features={{ columnMenu: true, settings: true, toolbar: true }}
      response={[{ reference: 'A-1' }]}
      title='Orders'
    />,
  );

const button = (name: string) => screen.queryByRole('button', { name });

const panelTag = () => screen.getByTestId('side-panel').tagName;

describe('a settings panel in a table with no room to pin it', () => {
  it.each(PANELS)(
    'offers no pin and closes: $opened settings, $layout, shouldFillHeight $shouldFillHeight',
    async ({ opened, ...args }) => {
      DEVICE.width = NARROW;
      renderTable(args);
      await openPanel(opened);

      expect(panelTag()).toBe('DIALOG');
      expect(button('Pin drawer')).toBeNull();

      await press(screen.getByRole('button', { name: 'Close drawer' }));

      expect(screen.queryByTestId('side-panel')).toBeNull();
    },
  );

  it.each(PANELS)(
    'leaves a pin aside and takes it up again: $opened settings, $layout, shouldFillHeight $shouldFillHeight',
    async ({ opened, ...args }) => {
      renderTable(args);
      await openPanel(opened);
      await press(screen.getByRole('button', { name: 'Pin drawer' }));
      expect(panelTag()).toBe('ASIDE');

      resizeTo(NARROW);
      expect(panelTag()).toBe('DIALOG');
      expect(button('Unpin drawer')).toBeNull();
      expect(button('Pin drawer')).toBeNull();

      resizeTo(WIDE);
      expect(panelTag()).toBe('ASIDE');
      expect(button('Unpin drawer')).not.toBeNull();
    },
  );

  it.each(PANELS)(
    'closes a pinned panel with its close button, and keeps the pin: $opened settings, $layout, shouldFillHeight $shouldFillHeight',
    async ({ opened, ...args }) => {
      renderTable(args);
      await openPanel(opened);
      await press(screen.getByRole('button', { name: 'Pin drawer' }));
      await press(screen.getByRole('button', { name: 'Cancel' }));
      expect(panelTag()).toBe('ASIDE');

      screen.getByRole('button', { name: 'Close drawer' }).focus();
      await press(screen.getByRole('button', { name: 'Close drawer' }));

      expect(screen.queryByTestId('side-panel')).toBeNull();
      expect(document.activeElement).toBe(
        button(
          opened === 'table' ? 'Table settings' : 'Reference column actions',
        ),
      );

      await openPanel(opened);
      expect(panelTag()).toBe('ASIDE');
    },
  );

  it.each(LAYOUTS)(
    'keeps a choice that is not accepted when the panel loses its room, and drops it on close: $layout, shouldFillHeight $shouldFillHeight',
    async (args) => {
      const choice = () => {
        const [, show] = screen.getAllByRole<HTMLInputElement>('switch');

        return show;
      };
      const openColumns = async () => {
        await openPanel('table');
        await press(screen.getByRole('tab', { name: 'Columns' }));
      };
      renderTable(args);
      await openColumns();
      await press(screen.getByRole('button', { name: 'Pin drawer' }));
      expect(choice()?.checked).toBe(true);
      await act(async () => {
        choice()?.click();
      });
      expect(choice()?.checked).toBe(false);

      resizeTo(NARROW);
      expect(panelTag()).toBe('DIALOG');
      expect(choice()?.checked).toBe(false);

      resizeTo(WIDE);
      await press(screen.getByRole('button', { name: 'Close drawer' }));
      await openColumns();
      expect(choice()?.checked).toBe(true);
    },
  );

  it.each(PANELS)(
    'gives the focus back after a pin and an unpin: $opened settings, $layout, shouldFillHeight $shouldFillHeight',
    async ({ opened, ...args }) => {
      renderTable(args);
      await openPanel(opened);
      await press(screen.getByRole('button', { name: 'Pin drawer' }));
      await press(screen.getByRole('button', { name: 'Unpin drawer' }));
      expect(panelTag()).toBe('DIALOG');

      await press(screen.getByRole('button', { name: 'Accept' }));

      expect(screen.queryByTestId('side-panel')).toBeNull();
      expect(document.activeElement).toBe(
        button(
          opened === 'table' ? 'Table settings' : 'Reference column actions',
        ),
      );
    },
  );

  it('leaves the focus where it is when a panel closes and something has it', async () => {
    renderTable({ layout: 'static', shouldFillHeight: false });
    await openPanel('table');
    await press(screen.getByRole('button', { name: 'Pin drawer' }));
    const elsewhere = screen.getByRole('button', {
      name: 'Reference column actions',
    });
    elsewhere.focus();

    await press(screen.getByRole('button', { name: 'Close drawer' }));

    expect(screen.queryByTestId('side-panel')).toBeNull();
    expect(document.activeElement).toBe(elsewhere);
  });

  it.each(PANELS)(
    'closes on Accept: $opened settings, $layout, shouldFillHeight $shouldFillHeight',
    async ({ opened, ...args }) => {
      renderTable(args);
      await openPanel(opened);
      await press(screen.getByRole('button', { name: 'Pin drawer' }));
      await press(screen.getByRole('button', { name: 'Accept' }));
      expect(panelTag()).toBe('ASIDE');

      resizeTo(NARROW);
      await press(screen.getByRole('button', { name: 'Accept' }));
      expect(screen.queryByTestId('side-panel')).toBeNull();
    },
  );
});

type SavedTableArgs = {
  readonly layout: 'static' | 'virtual';
  readonly metaState?: Partial<TableMetaState>;
  readonly uiFlags?: TablePersistence['uiFlags'];
};

const SAVED_PIN = {
  isTableSettingsOpen: true,
  isTableSettingsPinned: true,
  persistenceKey: 'orders',
} as const;

const SavedTable = ({
  layout,
  metaState,
  uiFlags = vi.fn(),
}: SavedTableArgs) => (
  <NotificationProvider>
    <TablePersistenceContext
      value={{
        columnSizing: vi.fn(),
        tableSearch: vi.fn(),
        tableSearchChange: vi.fn(),
        tableState: vi.fn(),
        uiFlags,
      }}
    >
      <TableConfigProvider
        columnsState={{ columns: [...COLUMNS] }}
        metaState={{ ...SAVED_PIN, ...metaState }}
      >
        <TableFocusProvider>
          <FiltersDataProvider columns={[...COLUMNS]}>
            <TableOwnStackContext value>
              <Table
                columns={COLUMNS}
                features={{ settings: true, toolbar: true }}
                layout={layout}
                response={[{ reference: 'A-1' }]}
              />
            </TableOwnStackContext>
          </FiltersDataProvider>
        </TableFocusProvider>
      </TableConfigProvider>
    </TablePersistenceContext>
  </NotificationProvider>
);

const settle = async () => {
  await act(async () => {
    await Promise.resolve();
  });
};

const partsOf = (container: HTMLElement) => {
  const frame = [...container.querySelectorAll('div')].find((element) =>
    hasStylexStyle({ element, style: unmeasuredPanelStyles.frame }),
  );
  const wrapper = [...container.querySelectorAll('div')].find((element) =>
    hasStylexStyle({ element, style: unmeasuredPanelStyles.wrapper }),
  );

  return { frame, wrapper };
};

describe('a pin saved on an earlier visit', () => {
  it.each(['static', 'virtual'] as const)(
    'lets the panel wrap away from the rows until the %s table is measured',
    async (layout) => {
      const server = document.createElement('div');
      server.innerHTML = renderToStaticMarkup(<SavedTable layout={layout} />);
      const { frame, wrapper } = partsOf(server);

      expect(server.querySelector('aside')).not.toBeNull();
      expect(frame?.parentElement).toBe(wrapper);
      expect(frame?.contains(server.querySelector('table'))).toBe(true);

      const { container } = render(<SavedTable layout={layout} />);
      await settle();

      expect(panelTag()).toBe('ASIDE');
      expect(partsOf(container)).toStrictEqual({
        frame: undefined,
        wrapper: undefined,
      });
    },
  );

  it.each([
    { isTableSettingsOpen: false },
    { isTableSettingsPinned: false },
    { isColumnSettingsPinned: true, isTableSettingsOpen: false },
    { isColumnSettingsOpen: true, isTableSettingsPinned: false },
  ])('wraps nothing without an open pinned panel: %o', (metaState) => {
    const server = document.createElement('div');
    server.innerHTML = renderToStaticMarkup(
      <SavedTable layout='static' metaState={metaState} />,
    );

    expect(partsOf(server)).toStrictEqual({
      frame: undefined,
      wrapper: undefined,
    });
  });

  it.each(['static', 'virtual'] as const)(
    'stays saved when the panel is closed in a narrow %s table',
    async (layout) => {
      DEVICE.width = NARROW;
      const uiFlags = vi.fn<TablePersistence['uiFlags']>();
      render(<SavedTable layout={layout} uiFlags={uiFlags} />);
      await settle();
      expect(panelTag()).toBe('DIALOG');

      await press(screen.getByRole('button', { name: 'Close drawer' }));

      const saved = JSON.stringify(uiFlags.mock.lastCall);
      expect(saved).toContain(String.raw`isTableSettingsPinned\":true`);
      expect(saved).toContain(String.raw`isTableSettingsOpen\":false`);
      expect(saved).not.toContain('pinnedPanelRoom');

      resizeTo(WIDE);
      await openPanel('table');
      expect(panelTag()).toBe('ASIDE');
    },
  );

  it('leaves the rows their width beside a panel saved wider than fits', async () => {
    DEVICE.width = 1000;
    render(
      <SavedTable layout='static' metaState={{ settingsPanelWidth: 900 }} />,
    );
    await settle();

    expect(screen.getByTestId('side-panel').style.cssText).toContain(
      String(1000 - 20 * 16),
    );

    resizeTo(NARROW);
    expect(panelTag()).toBe('DIALOG');
    expect(screen.getByTestId('side-panel').style.cssText).toContain('900px');
  });
});
