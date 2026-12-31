// @vitest-environment jsdom
import type { ReactNode } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableDrawersSection } from './TableDrawersSection.component';

type ColumnDrawerProviderProps = {
  readonly children: ReactNode;
};

type TableDrawerProviderProps = {
  readonly children: ReactNode;
};

const {
  useGetTableColumnSelectedKeyMock,
  useGetTableDrawersSyncNonceMock,
  useGetTableIsColumnSettingsOpenMock,
  useGetTableIsTableSettingsOpenMock,
} = vi.hoisted(() => ({
  useGetTableColumnSelectedKeyMock: vi.fn(),
  useGetTableDrawersSyncNonceMock: vi.fn(() => 0),
  useGetTableIsColumnSettingsOpenMock: vi.fn(),
  useGetTableIsTableSettingsOpenMock: vi.fn(),
}));

const columnSettingsDrawerPropsSpy = vi.hoisted(() => vi.fn());
const tableSettingsDrawerPropsSpy = vi.hoisted(() => vi.fn());

const MockColumnDrawerProvider = ({ children }: ColumnDrawerProviderProps) => {
  return (
    <div
      data-column-key={useGetTableColumnSelectedKeyMock()}
      data-testid='column-drawer-provider'
    >
      {children}
    </div>
  );
};

const MockColumnSettingsDrawer = () => {
  const columnKey = useGetTableColumnSelectedKeyMock();

  columnSettingsDrawerPropsSpy({ columnKey });
  return <div>Column Settings Drawer: {columnKey}</div>;
};

const MockTableDrawerProvider = ({ children }: TableDrawerProviderProps) => {
  return <div data-testid='table-drawer-provider'>{children}</div>;
};

const MockTableSettingsDrawer = () => {
  tableSettingsDrawerPropsSpy({});
  return <div>Table Settings Drawer</div>;
};

vi.mock('#ui/components/Table/TableSettingsDrawer', () => ({
  get TableSettingsDrawer() {
    return MockTableSettingsDrawer;
  },
}));

vi.mock(
  '#ui/components/Table/TableSettingsDrawer/TableDrawerContext/TableDrawerContext.provider',
  () => ({
    get TableDrawerProvider() {
      return MockTableDrawerProvider;
    },
  }),
);

vi.mock('../ColumnSettingsDrawer', () => ({
  get ColumnSettingsDrawer() {
    return MockColumnSettingsDrawer;
  },
}));

vi.mock(
  '../ColumnSettingsDrawer/ColumnDrawerContext/ColumnDrawerContext.provider',
  () => ({
    get ColumnDrawerProvider() {
      return MockColumnDrawerProvider;
    },
  }),
);

vi.mock('../contexts/TableConfig/meta/selectors', () => ({
  useGetTableColumnSelectedKey: useGetTableColumnSelectedKeyMock,
  useGetTableDrawersSyncNonce: useGetTableDrawersSyncNonceMock,
  useGetTableIsColumnSettingsOpen: useGetTableIsColumnSettingsOpenMock,
  useGetTableIsTableSettingsOpen: useGetTableIsTableSettingsOpenMock,
}));

vi.mock('./useMeasurePinnedPanelRoom.hook', () => ({
  useMeasurePinnedPanelRoom: vi.fn(),
}));

vi.mock('./useReturnSettingsFocus.hook', () => ({
  useReturnSettingsFocus: vi.fn(),
}));

afterEach(() => {
  cleanup();
});

describe('TableDrawersSection', () => {
  afterEach(() => {
    useGetTableDrawersSyncNonceMock.mockReset();
    useGetTableDrawersSyncNonceMock.mockReturnValue(0);
  });

  it('renders table settings drawer when table drawer is open', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(true);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(false);
    useGetTableColumnSelectedKeyMock.mockReturnValue('');

    render(<TableDrawersSection />);

    expect(screen.getByTestId('table-drawer-provider').textContent).toContain(
      'Table Settings Drawer',
    );
  });

  it('renders column settings drawer when both drawers are open', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(true);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(true);
    useGetTableColumnSelectedKeyMock.mockReturnValue('customer');

    render(<TableDrawersSection />);

    expect(screen.getByTestId('column-drawer-provider').dataset.columnKey).toBe(
      'customer',
    );
    expect(screen.queryByTestId('table-drawer-provider')).toBeNull();
  });

  it('renders column settings drawer when column drawer is open with selected key', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(false);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(true);
    useGetTableColumnSelectedKeyMock.mockReturnValue('revenue');

    render(<TableDrawersSection />);

    expect(screen.getByTestId('column-drawer-provider').dataset.columnKey).toBe(
      'revenue',
    );
    expect(
      screen.getByText('Column Settings Drawer: revenue').textContent,
    ).toBe('Column Settings Drawer: revenue');
  });

  it.each([
    { columnKey: '', drawer: 'table' },
    { columnKey: 'revenue', drawer: 'column' },
  ])(
    'starts the $drawer drawer again after a sync',
    ({ columnKey, drawer }) => {
      useGetTableIsTableSettingsOpenMock.mockReturnValue(drawer === 'table');
      useGetTableIsColumnSettingsOpenMock.mockReturnValue(drawer === 'column');
      useGetTableColumnSelectedKeyMock.mockReturnValue(columnKey);
      const { rerender } = render(<TableDrawersSection />);
      const before = screen.getByTestId(`${drawer}-drawer-provider`);

      rerender(<TableDrawersSection />);
      expect(screen.getByTestId(`${drawer}-drawer-provider`)).toBe(before);

      useGetTableDrawersSyncNonceMock.mockReturnValue(1);
      rerender(<TableDrawersSection />);
      expect(screen.getByTestId(`${drawer}-drawer-provider`)).not.toBe(before);
    },
  );

  it('renders nothing when no drawer is open', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(false);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(false);
    useGetTableColumnSelectedKeyMock.mockReturnValue('');

    const { container } = render(<TableDrawersSection />);
    expect(container.firstChild).toBeNull();
  });

  it('restores table settings drawer after column drawer closes when previous table state was open', () => {
    const visibilityState = {
      columnKey: '',
      isColumnSettingsOpen: false,
      isTableSettingsOpen: true,
    };

    useGetTableColumnSelectedKeyMock.mockImplementation(
      () => visibilityState.columnKey,
    );
    useGetTableIsColumnSettingsOpenMock.mockImplementation(
      () => visibilityState.isColumnSettingsOpen,
    );
    useGetTableIsTableSettingsOpenMock.mockImplementation(
      () => visibilityState.isTableSettingsOpen,
    );

    const { rerender } = render(<TableDrawersSection />);

    expect(screen.getByTestId('table-drawer-provider')).toBeTruthy();
    expect(screen.queryByTestId('column-drawer-provider')).toBeNull();

    visibilityState.columnKey = 'status';
    visibilityState.isColumnSettingsOpen = true;
    visibilityState.isTableSettingsOpen = false;
    rerender(<TableDrawersSection />);

    expect(screen.getByTestId('column-drawer-provider').dataset.columnKey).toBe(
      'status',
    );
    expect(screen.queryByTestId('table-drawer-provider')).toBeNull();

    visibilityState.columnKey = '';
    visibilityState.isColumnSettingsOpen = false;
    visibilityState.isTableSettingsOpen = true;
    rerender(<TableDrawersSection />);

    expect(screen.getByTestId('table-drawer-provider')).toBeTruthy();
    expect(screen.queryByTestId('column-drawer-provider')).toBeNull();
  });

  it('renders table settings drawer in loading mode when pinned drawer is open during loading', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(true);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(false);
    useGetTableColumnSelectedKeyMock.mockReturnValue('');

    render(<TableDrawersSection />);

    expect(screen.getByText('Table Settings Drawer').textContent).toBe(
      'Table Settings Drawer',
    );
    expect(screen.getByTestId('table-drawer-provider')).toBeTruthy();
    expect(tableSettingsDrawerPropsSpy).toHaveBeenCalledWith({});
  });

  it('renders column settings drawer in loading mode when pinned drawer is open during loading', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(false);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(true);
    useGetTableColumnSelectedKeyMock.mockReturnValue('name');

    render(<TableDrawersSection />);

    expect(screen.getByText('Column Settings Drawer: name').textContent).toBe(
      'Column Settings Drawer: name',
    );
    expect(columnSettingsDrawerPropsSpy).toHaveBeenCalledWith({
      columnKey: 'name',
    });
  });

  it('renders table settings drawer in loading-more mode even when unpinned', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(true);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(false);
    useGetTableColumnSelectedKeyMock.mockReturnValue('');

    render(<TableDrawersSection />);

    expect(tableSettingsDrawerPropsSpy).toHaveBeenCalledWith({});
  });

  it('renders column settings drawer in loading-more mode even when unpinned', () => {
    useGetTableIsTableSettingsOpenMock.mockReturnValue(false);
    useGetTableIsColumnSettingsOpenMock.mockReturnValue(true);
    useGetTableColumnSelectedKeyMock.mockReturnValue('status');

    render(<TableDrawersSection />);

    expect(columnSettingsDrawerPropsSpy).toHaveBeenCalledWith({
      columnKey: 'status',
    });
  });
});
