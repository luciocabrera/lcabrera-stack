// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import '#ui/utils/tests/registerSectionFooterMocks';

const { clearAllSettingsMock, resetSortingMock, resetTableSettingsMock } =
  vi.hoisted(() => ({
    clearAllSettingsMock: vi.fn(),
    resetSortingMock: vi.fn(),
    resetTableSettingsMock: vi.fn(),
  }));

vi.mock('../../TableDrawerContext/actions', () => ({
  useClearAllSettings: () => clearAllSettingsMock,
  useResetSorting: () => resetSortingMock,
  useResetTableSettings: () => resetTableSettingsMock,
}));

import { AllSettingsSection } from './AllSettingsSection.component';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  clearAllSettingsMock.mockReset();
  resetTableSettingsMock.mockReset();
});

describe('AllSettingsSection', () => {
  it('renders the section header', () => {
    render(<AllSettingsSection />);

    expect(
      screen.getByRole('heading', { name: 'All Settings' }),
    ).not.toBeNull();
  });

  it('clears all settings through the drawer action', () => {
    render(<AllSettingsSection />);

    fireEvent.click(screen.getByRole('button', { name: /Clear All Settings/ }));

    expect(clearAllSettingsMock).toHaveBeenCalledTimes(1);
    expect(resetTableSettingsMock).not.toHaveBeenCalled();
  });

  it('resets all settings, and the sort after them', () => {
    render(<AllSettingsSection />);

    fireEvent.click(screen.getByRole('button', { name: /Reset All Settings/ }));

    expect(resetTableSettingsMock).toHaveBeenCalledTimes(1);
    expect(resetSortingMock).toHaveBeenCalledAfter(resetTableSettingsMock);
    expect(clearAllSettingsMock).not.toHaveBeenCalled();
  });

  it('disables both actions while busy, so neither fires', () => {
    render(<AllSettingsSection isBusy />);

    const clearButton = screen.getByRole('button', {
      name: /Clear All Settings/,
    });
    const resetButton = screen.getByRole('button', {
      name: /Reset All Settings/,
    });

    expect(clearButton.hasAttribute('aria-disabled')).toBe(true);
    expect(resetButton.hasAttribute('aria-disabled')).toBe(true);

    fireEvent.click(clearButton);
    fireEvent.click(resetButton);

    expect(clearAllSettingsMock).not.toHaveBeenCalled();
    expect(resetTableSettingsMock).not.toHaveBeenCalled();
  });

  it('leaves both actions enabled when not busy', () => {
    render(<AllSettingsSection />);

    expect(
      screen
        .getByRole('button', {
          name: /Clear All Settings/,
        })
        .hasAttribute('aria-disabled'),
    ).toBe(false);
    expect(
      screen
        .getByRole('button', {
          name: /Reset All Settings/,
        })
        .hasAttribute('aria-disabled'),
    ).toBe(false);
  });
});
