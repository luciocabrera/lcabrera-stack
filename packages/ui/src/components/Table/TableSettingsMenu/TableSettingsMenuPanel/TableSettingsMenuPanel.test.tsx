// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';

import type {
  TableFeatures,
  TableQuickAction,
  TableViewMode,
} from '../../Table.types';

const { toggleSettings } = vi.hoisted(() => ({ toggleSettings: vi.fn() }));

vi.mock('../../contexts/TableConfig/meta/actions', () => ({
  useToogleTableIsTableSettingsOpen: () => toggleSettings,
}));

vi.mock('../../contexts/TableWrapper', () => ({
  useTableContainerRef: () => ({ current: null }),
}));

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '../../utils/resolveTablePresentation.util';
import { TableSettingsMenuPanel } from './TableSettingsMenuPanel.component';

type OpenArgs = {
  readonly features?: TableFeatures;
  readonly hasCards?: boolean;
  readonly isHidden?: boolean;
  readonly isPlaced?: boolean;
  readonly quickActions?: readonly TableQuickAction[];
  readonly viewMode?: TableViewMode;
  readonly viewSwitchKey?: string;
};

const open = ({
  features,
  hasCards = true,
  isHidden = false,
  isPlaced = true,
  quickActions = ['view', 'sortSigns'],
  viewMode,
  viewSwitchKey,
}: OpenArgs) => {
  const closeMenu = vi.fn();
  const presentation = resolveTablePresentation({
    compactLayout: hasCards ? 'cards' : 'none',
    features: { columnMenu: true, ...features },
    layout: 'static',
    quickActions: { defaults: quickActions },
    sortSign: { isHidden, key: 'orders' },
    viewMode,
    viewSwitchKey,
  });
  const content = (
    <GlobalSettingsProvider initialSettings={INITIAL_GLOBAL_SETTINGS}>
      <TablePresentationContext value={presentation}>
        <TableSettingsMenuPanel closeMenu={closeMenu} isPlaced={isPlaced} />
      </TablePresentationContext>
    </GlobalSettingsProvider>
  );
  const Stub = createRoutesStub([{ Component: () => content, path: '/' }]);

  render(<Stub />);

  return { closeMenu };
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('TableSettingsMenuPanel', () => {
  it('puts the first focus on the view that is picked', () => {
    open({ viewMode: 'table', viewSwitchKey: 'orders' });

    expect(document.activeElement).toBe(
      screen.getByRole('radio', { name: /^Table/u }),
    );
  });

  it('puts the first focus on the sort signs where there is no view', () => {
    open({ isHidden: true });

    expect(document.activeElement).toBe(screen.getByRole('checkbox'));
  });

  it('leaves the focus alone until it has its place', () => {
    open({ isPlaced: false, viewSwitchKey: 'orders' });

    expect(document.activeElement).toBe(document.body);
  });

  it.each([
    { lines: 2, quickActions: ['view', 'sortSigns'], shown: [3, 1] },
    { lines: 1, quickActions: ['view'], shown: [3, 0] },
    { lines: 1, quickActions: ['sortSigns'], shown: [0, 1] },
  ] as const)(
    'shows only $quickActions, each with a line under it',
    ({ lines, quickActions, shown }) => {
      open({ quickActions, viewSwitchKey: 'orders' });

      expect(screen.queryAllByRole('separator')).toHaveLength(lines);
      expect([
        screen.queryAllByRole('radio').length,
        screen.queryAllByRole('checkbox').length,
      ]).toStrictEqual(shown);
    },
  );

  it.each([
    { hasCards: true, notes: 1 },
    { hasCards: false, notes: 0 },
  ])(
    'has $notes notes about cards with hasCards $hasCards',
    ({ hasCards, notes }) => {
      open({ hasCards });

      expect(screen.getAllByRole('checkbox')).toHaveLength(1);
      expect(screen.queryAllByText('Cards have no headers')).toHaveLength(
        notes,
      );
    },
  );

  it('closes itself and opens the full settings', () => {
    const { closeMenu } = open({});

    fireEvent.click(screen.getByRole('button', { name: 'All settings' }));

    expect(closeMenu).toHaveBeenCalledOnce();
    expect(toggleSettings).toHaveBeenCalledOnce();
  });
});
