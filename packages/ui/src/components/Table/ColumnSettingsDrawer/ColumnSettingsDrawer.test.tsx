// @vitest-environment jsdom
import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { ColumnSettingsDrawer } from './ColumnSettingsDrawer.component';

type MockButtonProps = {
  readonly children: ReactNode;
  readonly onClick?: () => void;
};

type MockSidePanelHeaderProps = {
  readonly actions?: ReactNode;
  readonly children: ReactNode;
};

type MockSidePanelHeaderToolbarProps = {
  readonly onClose?: () => void;
  readonly onTogglePin?: () => void;
};

type MockSidePanelProps = {
  readonly 'aria-label'?: string;
  readonly children: ReactNode;
  readonly onClose?: () => void;
  readonly onWidthReset?: () => void;
};

type MockTabsProps = {
  readonly tabs: readonly { readonly header: string }[];
};

type MockTitleProps = {
  readonly children: ReactNode;
  readonly icon?: ReactNode;
};

const {
  batchSetColumnDrawerSettingsMock,
  resetAllColumnDrawerSettingsMock,
  resetPanelWidthMock,
  setTableColumnSettingsSelectedTabMock,
  setTableIsColumnSettingsPinnedMock,
  useGetNormalizedColumnMock,
  useGetTableIsLoadingMock,
  useGetTableIsLoadingMoreMock,
  useTableWrapperRefMock,
} = vi.hoisted(() => ({
  batchSetColumnDrawerSettingsMock: vi.fn(),
  resetAllColumnDrawerSettingsMock: vi.fn(),
  resetPanelWidthMock: vi.fn(),
  setTableColumnSettingsSelectedTabMock: vi.fn(),
  setTableIsColumnSettingsPinnedMock: vi.fn(),
  useGetNormalizedColumnMock: vi.fn(),
  useGetTableIsLoadingMock: vi.fn(() => false),
  useGetTableIsLoadingMoreMock: vi.fn(() => false),
  useTableWrapperRefMock: vi.fn(),
}));

const MockButton = ({ children, onClick }: MockButtonProps) => {
  return (
    <button onClick={onClick} type='button'>
      {children}
    </button>
  );
};

const MockDetailsSection = () => {
  return <div>Details</div>;
};

const MockFilterSection = () => {
  return <div>Filter</div>;
};

const MockGeneralSection = () => {
  return <div>General</div>;
};

const MockPinningSection = () => {
  return <div>Pinning</div>;
};

const MockSettingsIcon = () => {
  return <span>settings-icon</span>;
};

const MockSidePanel = ({
  'aria-label': ariaLabel,
  children,
  onClose,
  onWidthReset,
}: MockSidePanelProps) => {
  return (
    <div aria-label={ariaLabel} data-testid='side-panel' role='dialog'>
      <button onClick={onClose} type='button'>
        SidePanel Close
      </button>
      <button onClick={onWidthReset} type='button'>
        SidePanel Width Reset
      </button>
      {children}
    </div>
  );
};

const MockSidePanelBody = ({ children }: MockSidePanelProps) => {
  return <div>{children}</div>;
};

const MockSidePanelFooter = ({ children }: MockSidePanelProps) => {
  return <div>{children}</div>;
};

const MockSidePanelHeader = ({
  actions,
  children,
}: MockSidePanelHeaderProps) => {
  return (
    <div>
      {actions}
      {children}
    </div>
  );
};

const MockSidePanelHeaderToolbar = ({
  onClose,
  onTogglePin,
}: MockSidePanelHeaderToolbarProps) => {
  return (
    <div>
      <button onClick={onTogglePin} type='button'>
        Toggle pin
      </button>
      <button onClick={onClose} type='button'>
        Close
      </button>
    </div>
  );
};

const MockSidePanelTitle = ({ children, icon }: MockTitleProps) => {
  return (
    <h2>
      {icon}
      {children}
    </h2>
  );
};

const MockSortingSection = () => {
  return <div>Sorting</div>;
};

const MockTabs = ({ tabs }: MockTabsProps) => {
  return (
    <div data-testid='tabs'>{tabs.map((tab) => tab.header).join('|')}</div>
  );
};

const MockUseBatchSetColumnDrawerSettings = () => {
  return batchSetColumnDrawerSettingsMock;
};

const MockUseResetAllColumnDrawerSettings = () => {
  return resetAllColumnDrawerSettingsMock;
};

vi.mock('#ui/components/Button', () => ({
  get Button() {
    return MockButton;
  },
}));

vi.mock('#ui/components/Icons', () => ({
  get SettingsIcon() {
    return MockSettingsIcon;
  },
}));

vi.mock('#ui/components/SidePanel', () => ({
  get SidePanel() {
    return MockSidePanel;
  },
  get SidePanelBody() {
    return MockSidePanelBody;
  },
  get SidePanelFooter() {
    return MockSidePanelFooter;
  },
  get SidePanelHeader() {
    return MockSidePanelHeader;
  },
  get SidePanelHeaderToolbar() {
    return MockSidePanelHeaderToolbar;
  },
  get SidePanelTitle() {
    return MockSidePanelTitle;
  },
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetNormalizedColumn: useGetNormalizedColumnMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useResetTableSettingsPanelWidth: () => resetPanelWidthMock,
  useSetTableColumnSettingsSelectedTab: () =>
    setTableColumnSettingsSelectedTabMock,
  useSetTableIsColumnSettingsPinned: () => setTableIsColumnSettingsPinnedMock,
  useSetTableSettingsPanelWidth: () => vi.fn(),
  useSyncTableSettingsPanelWidth: () => vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableColumnSelectedKey: () => 'customer',
  useGetTableColumnSettingsSelectedTab: () => 'general',
  useGetTableIsColumnSettingsPinned: () => false,
  useGetTableSettingsPanelWidth: vi.fn(),
  useGetTableSettingsTabOrder: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableWrapper', () => ({
  useTableWrapperRef: useTableWrapperRefMock,
}));

vi.mock('#ui/components/Table/contexts/TableData/data/selectors', () => ({
  useGetTableIsLoading: () => useGetTableIsLoadingMock(),
  useGetTableIsLoadingMore: () => useGetTableIsLoadingMoreMock(),
}));

vi.mock('#ui/components/Tabs', () => ({
  get Tabs() {
    return MockTabs;
  },
}));

vi.mock('./ColumnDrawerContext/actions', () => ({
  get useBatchSetColumnDrawerSettings() {
    return MockUseBatchSetColumnDrawerSettings;
  },
  get useResetAllColumnDrawerSettings() {
    return MockUseResetAllColumnDrawerSettings;
  },
}));

vi.mock('./DetailsSection', () => ({
  get DetailsSection() {
    return MockDetailsSection;
  },
}));

vi.mock('./FilterSection', () => ({
  get FilterSection() {
    return MockFilterSection;
  },
}));

vi.mock('./GeneralSection', () => ({
  get GeneralSection() {
    return MockGeneralSection;
  },
}));

vi.mock('./PinningSection', () => ({
  get PinningSection() {
    return MockPinningSection;
  },
}));

vi.mock('./SortingSection', () => ({
  get SortingSection() {
    return MockSortingSection;
  },
}));

afterEach(() => {
  batchSetColumnDrawerSettingsMock.mockReset();
  resetAllColumnDrawerSettingsMock.mockReset();
  setTableColumnSettingsSelectedTabMock.mockReset();
  setTableIsColumnSettingsPinnedMock.mockReset();
  useGetTableIsLoadingMock.mockReset();
  useGetTableIsLoadingMock.mockReturnValue(false);
  useGetTableIsLoadingMoreMock.mockReset();
  useGetTableIsLoadingMoreMock.mockReturnValue(false);
  useGetNormalizedColumnMock.mockReset();
  useTableWrapperRefMock.mockReset();
  cleanup();
});

describe('ColumnSettingsDrawer', () => {
  it('includes all conditional tabs for filterable, sortable, non-static columns', () => {
    useGetNormalizedColumnMock.mockReturnValue({
      dataType: 'number',
      isFilterable: true,
      isSortable: true,
      isStatic: false,
      label: 'Revenue',
    });

    render(<ColumnSettingsDrawer />);

    expect(screen.getByTestId('tabs').textContent).toBe(
      'General|Pinning|Filter|Sorting|Details',
    );
    expect(
      screen.getByRole('heading', { name: /Revenue/i }).textContent,
    ).toContain('Revenue');
    expect(screen.getByRole('dialog', { name: 'Revenue' })).toBeDefined();
  });

  it('omits filter, sorting, and pinning tabs when column settings disallow them', () => {
    useGetNormalizedColumnMock.mockReturnValue({
      dataType: undefined,
      isFilterable: false,
      isSortable: false,
      isStatic: true,
      label: 'Status',
    });

    render(<ColumnSettingsDrawer />);

    expect(screen.getByTestId('tabs').textContent).toBe('General|Details');
  });

  it('wires the panel width reset, which it shares with the table drawer', () => {
    useGetNormalizedColumnMock.mockReturnValue({
      dataType: 'string',
      isFilterable: true,
      isSortable: true,
      key: 'name',
      label: 'Name',
    });

    render(<ColumnSettingsDrawer />);

    fireEvent.click(
      screen.getByRole('button', { name: 'SidePanel Width Reset' }),
    );

    expect(resetPanelWidthMock).toHaveBeenCalledTimes(1);
  });

  it('calls batch and reset actions from footer buttons', () => {
    useGetNormalizedColumnMock.mockReturnValue({
      dataType: 'string',
      isFilterable: true,
      isSortable: true,
      isStatic: false,
      label: 'Customer',
    });

    render(<ColumnSettingsDrawer />);

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(batchSetColumnDrawerSettingsMock).toHaveBeenCalledTimes(1);
    expect(resetAllColumnDrawerSettingsMock).toHaveBeenCalledWith(true);
  });

  it('wires header toolbar interactions to drawer handlers', () => {
    useGetNormalizedColumnMock.mockReturnValue({
      dataType: 'string',
      isFilterable: true,
      isSortable: true,
      isStatic: false,
      label: 'Customer',
    });

    render(<ColumnSettingsDrawer />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle pin' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(setTableIsColumnSettingsPinnedMock).toHaveBeenCalledWith(true);
    expect(resetAllColumnDrawerSettingsMock).toHaveBeenCalledWith(true);
  });

  it('does not run actions when drawer is busy', () => {
    useGetTableIsLoadingMock.mockReturnValue(true);
    useGetNormalizedColumnMock.mockReturnValue({
      dataType: 'string',
      isFilterable: true,
      isSortable: true,
      isStatic: false,
      label: 'Customer',
    });

    render(<ColumnSettingsDrawer />);

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Toggle pin' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(screen.getByRole('button', { name: 'SidePanel Close' }));

    expect(batchSetColumnDrawerSettingsMock).not.toHaveBeenCalled();
    expect(resetAllColumnDrawerSettingsMock).not.toHaveBeenCalled();
    expect(setTableIsColumnSettingsPinnedMock).not.toHaveBeenCalled();
  });
});
