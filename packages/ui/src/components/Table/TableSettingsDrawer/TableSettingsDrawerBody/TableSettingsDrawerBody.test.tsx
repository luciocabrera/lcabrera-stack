// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { use } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { TabsPanelEdgesContext } from '#ui/components/Tabs/contexts/TabsPanelEdgesContext/TabsPanelEdgesContext.context';

const {
  isGroupingEnabledRef,
  selectedTabMock,
  setSelectedTabMock,
  tabOrderRef,
} = vi.hoisted(() => ({
  isGroupingEnabledRef: { current: false },
  selectedTabMock: vi.fn(() => 'general'),
  setSelectedTabMock: vi.fn(),
  tabOrderRef: { current: undefined as readonly string[] | undefined },
}));

type MockTabsProps = {
  readonly isBusy?: boolean;
  readonly onSelectTab?: (tabKey: string) => void;
  readonly selectedTab?: string;
  readonly tabs: readonly {
    readonly children: ReactNode;
    readonly hasPadding?: boolean;
    readonly header: string;
    readonly key: string;
  }[];
};

vi.mock('#ui/components/SidePanel', () => ({
  SidePanelBody: ({ children }: { readonly children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock('#ui/components/Tabs', () => ({
  Tabs: ({ isBusy, onSelectTab, selectedTab, tabs }: MockTabsProps) => (
    <div
      data-busy={String(isBusy)}
      data-has-panel-edges={String(use(TabsPanelEdgesContext))}
      data-selected-tab={selectedTab}
    >
      <button
        onClick={() => {
          onSelectTab?.('sorting');
        }}
        type='button'
      >
        Select sorting tab
      </button>
      {tabs.map((tab) => (
        <section
          data-has-padding={String(tab.hasPadding !== false)}
          key={tab.key}
        >
          <h2>{tab.header}</h2>
          {tab.children}
        </section>
      ))}
    </div>
  ),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/actions', () => ({
  useSetTableSettingsSelectedTab: () => setSelectedTabMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableIsGroupingEnabled: () => isGroupingEnabledRef.current,
  useGetTableSettingsSelectedTab: () => selectedTabMock(),
  useGetTableSettingsTabOrder: () => tabOrderRef.current,
}));

vi.mock('../ColumnOrderSection', () => ({
  ColumnOrderSection: () => <div>Column order section</div>,
}));

vi.mock(
  '../ColumnOrderSection/ColumnOrderSectionContext/ColumnOrderSectionContext.provider',
  () => ({
    ColumnOrderSectionProvider: ({
      children,
    }: {
      readonly children: ReactNode;
    }) => <div>{children}</div>,
  }),
);

vi.mock('../DetailsSection', () => ({
  DetailsSection: () => <div>Details section</div>,
}));

vi.mock('../DisplaySettingsSection', () => ({
  DisplaySettingsSection: () => <div>Display section</div>,
}));

vi.mock('../FiltersSection', () => ({
  FiltersSection: () => <div>Filters section</div>,
}));

vi.mock('../GeneralSettingsSection', () => ({
  GeneralSettingsSection: () => <div>General settings section</div>,
}));

vi.mock('../GroupingSection', () => ({
  GroupingSection: () => <div>Grouping section</div>,
}));

vi.mock('../SortingSection', () => ({
  SortingSection: () => <div>Sorting section</div>,
}));

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '../../utils/resolveTablePresentation.util';
import { TableSettingsDrawerBody } from './TableSettingsDrawerBody.component';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  isGroupingEnabledRef.current = false;
  tabOrderRef.current = undefined;
  selectedTabMock.mockReset();
  selectedTabMock.mockReturnValue('general');
  setSelectedTabMock.mockReset();
});

describe('TableSettingsDrawerBody', () => {
  it('renders the expected section tabs', () => {
    render(<TableSettingsDrawerBody />);

    expect(screen.getByText('General').textContent).toBe('General');
    expect(screen.getByText('Filters').textContent).toBe('Filters');
    expect(screen.getByRole('heading', { name: 'Sorting' }).textContent).toBe(
      'Sorting',
    );
    expect(screen.getByText('Columns').textContent).toBe('Columns');
    expect(screen.getByText('Display').textContent).toBe('Display');
    expect(screen.getByText('Display section')).not.toBeNull();
  });

  it('has a Details tab only where the app asks for one', () => {
    tabOrderRef.current = ['details', 'general'];
    render(<TableSettingsDrawerBody />);

    expect(screen.queryByText('Details')).toBeNull();

    cleanup();
    render(
      <TablePresentationContext
        value={resolveTablePresentation({ features: { details: true } })}
      >
        <TableSettingsDrawerBody />
      </TablePresentationContext>,
    );

    expect(screen.getAllByRole('heading')[0]?.textContent).toBe('Details');
    expect(screen.getByText('Details section')).not.toBeNull();
  });

  it('paints no top-level Advanced tab, which the Grouping tab now holds', () => {
    render(<TableSettingsDrawerBody />);

    expect(screen.queryByText('Advanced')).toBeNull();
    expect(screen.queryByText('Advanced settings section')).toBeNull();
  });

  it('offers no Grouping tab for a route that cannot group', () => {
    render(<TableSettingsDrawerBody />);

    expect(screen.queryByText('Grouping')).toBeNull();
    expect(screen.queryByText('Grouping section')).toBeNull();
  });

  it('adds the Grouping tab where the route declared the capability', () => {
    isGroupingEnabledRef.current = true;

    render(<TableSettingsDrawerBody />);

    expect(screen.getByRole('heading', { name: 'Grouping' }).textContent).toBe(
      'Grouping',
    );
    expect(screen.getByText('Grouping section')).not.toBeNull();
  });

  it('puts Columns after General and Grouping after Sorting', () => {
    isGroupingEnabledRef.current = true;

    render(<TableSettingsDrawerBody />);

    const headers = screen
      .getAllByRole('heading')
      .map((heading) => heading.textContent);

    expect(headers).toEqual([
      'General',
      'Columns',
      'Filters',
      'Sorting',
      'Grouping',
      'Display',
    ]);
  });

  it('appends the Display tab to an order stored before it existed', () => {
    isGroupingEnabledRef.current = true;
    tabOrderRef.current = ['grouping', 'general'];

    render(<TableSettingsDrawerBody />);

    const headers = screen
      .getAllByRole('heading')
      .map((heading) => heading.textContent);

    expect(headers).toEqual([
      'Grouping',
      'General',
      'Columns',
      'Filters',
      'Sorting',
      'Display',
    ]);
  });

  it('ignores a stored order naming a tab the drawer does not have', () => {
    tabOrderRef.current = ['sorting', 'nonsense'];

    render(<TableSettingsDrawerBody />);

    const headers = screen
      .getAllByRole('heading')
      .map((heading) => heading.textContent);

    expect(headers).toEqual([
      'Sorting',
      'General',
      'Columns',
      'Filters',
      'Display',
    ]);
  });

  it('restores and persists the selected table settings tab', () => {
    selectedTabMock.mockReturnValue('sorting');

    render(<TableSettingsDrawerBody />);

    expect(
      screen.getByText('Select sorting tab').parentElement?.dataset.selectedTab,
    ).toBe('sorting');

    fireEvent.click(screen.getByRole('button', { name: 'Select sorting tab' }));

    expect(setSelectedTabMock).toHaveBeenCalledWith('sorting');
  });

  it('forwards the busy flag to the tabs', () => {
    render(<TableSettingsDrawerBody isBusy />);

    expect(
      screen.getByText('Select sorting tab').parentElement?.dataset.busy,
    ).toBe('true');
  });

  it('drops the body inset on the grouping tab and on no other', () => {
    isGroupingEnabledRef.current = true;

    render(<TableSettingsDrawerBody />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Grouping' }),
      'The grouping tab is absent, so the case below would pass without checking anything.',
    ).not.toBeNull();

    const flushTabs = screen
      .getAllByRole('heading', { level: 2 })
      .filter(
        (heading) => heading.parentElement?.dataset.hasPadding === 'false',
      )
      .map((heading) => heading.textContent);

    expect(
      flushTabs,
      'Only the grouping tab runs flush, so its nested tab strip lines up with the drawer strip; any other tab keeps the body inset.',
    ).toStrictEqual(['Grouping']);
  });

  it('lines the tabs up with the edges of the panel', () => {
    const { container } = render(<TableSettingsDrawerBody />);

    expect(
      container.querySelector('[data-has-panel-edges="true"]'),
    ).not.toBeNull();
  });
});
