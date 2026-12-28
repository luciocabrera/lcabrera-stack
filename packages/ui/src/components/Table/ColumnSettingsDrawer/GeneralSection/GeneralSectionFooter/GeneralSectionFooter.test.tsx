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

const { clearAllSettingsMock, resetAllSettingsMock } = vi.hoisted(() => ({
  clearAllSettingsMock: vi.fn(),
  resetAllSettingsMock: vi.fn(),
}));

vi.mock('../../ColumnDrawerContext/actions', () => ({
  useClearAllColumnDrawerSettings: () => clearAllSettingsMock,
  useResetAllColumnDrawerSettings: () => resetAllSettingsMock,
}));

import { GeneralSectionFooter } from './GeneralSectionFooter.component';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  clearAllSettingsMock.mockReset();
  resetAllSettingsMock.mockReset();
});

describe('GeneralSectionFooter', () => {
  it('renders the section header', () => {
    render(<GeneralSectionFooter />);

    expect(
      screen.getByRole('heading', { name: 'All Settings' }),
    ).not.toBeNull();
  });

  it('clears all settings through the drawer action', () => {
    render(<GeneralSectionFooter />);

    fireEvent.click(screen.getByRole('button', { name: /Clear All Settings/ }));

    expect(clearAllSettingsMock).toHaveBeenCalledTimes(1);
    expect(resetAllSettingsMock).not.toHaveBeenCalled();
  });

  it('resets all settings through the drawer action', () => {
    render(<GeneralSectionFooter />);

    fireEvent.click(screen.getByRole('button', { name: /Reset All Settings/ }));

    expect(resetAllSettingsMock).toHaveBeenCalledTimes(1);
    expect(clearAllSettingsMock).not.toHaveBeenCalled();
  });

  it('disables both actions while busy, so neither fires', () => {
    render(<GeneralSectionFooter isBusy />);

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
    expect(resetAllSettingsMock).not.toHaveBeenCalled();
  });

  it('leaves both actions enabled when not busy', () => {
    render(<GeneralSectionFooter />);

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
