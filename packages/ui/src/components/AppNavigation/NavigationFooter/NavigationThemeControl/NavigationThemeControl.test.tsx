// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const { collapsedPreferenceMock, sizePreferenceMock, useThemeMock } =
  vi.hoisted(() => ({
    collapsedPreferenceMock: vi.fn<() => string | undefined>(() => {}),
    sizePreferenceMock: vi.fn<() => string | undefined>(() => {}),
    useThemeMock: vi.fn(),
  }));

type MockButtonProps = {
  readonly children: ReactNode;
  readonly customStylex?: object;
  readonly icon?: ReactNode;
  readonly isIconOnly?: boolean;
  readonly onClick?: () => void;
  readonly size?: string;
  readonly tooltipContent?: string;
};

vi.mock('#ui/components/Button', () => ({
  Button: ({
    children,
    customStylex,
    icon,
    isIconOnly,
    onClick,
    size,
    tooltipContent = 'none',
  }: MockButtonProps) => (
    <button
      data-fills-width={String(customStylex === styles.footerButtonExpanded)}
      data-has-link-box={String(
        customStylex === getCompactControlStyle('mini'),
      )}
      data-icon={renderToStaticMarkup(icon)}
      data-icon-only={String(isIconOnly)}
      data-size={size}
      data-tooltip={tooltipContent}
      onClick={onClick}
      type='button'
    >
      {children}
    </button>
  ),
}));

vi.mock('#ui/contexts/GlobalSettingsContext/selectors', () => ({
  useGetGlobalNavigationCollapsedPreference: () => collapsedPreferenceMock(),
  useGetGlobalNavigationSizePreference: () => sizePreferenceMock(),
}));

vi.mock('#ui/hooks/useTheme.hook', () => ({
  useTheme: () => useThemeMock(),
}));

import { getCompactControlStyle } from '#ui/components/Navbar/utils/getCompactControlStyle.util';
import { THEME_ICONS } from '#ui/components/ThemePicker/ThemePicker.constants';

import { styles } from '../../AppNavigation.stylex';
import { NavigationThemeControl } from './NavigationThemeControl.component';

const setPreferenceMock = vi.fn();

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  collapsedPreferenceMock.mockReset();
  collapsedPreferenceMock.mockReturnValue(undefined);
  sizePreferenceMock.mockReset();
  sizePreferenceMock.mockReturnValue(undefined);
  setPreferenceMock.mockReset();
  useThemeMock.mockReset();
  useThemeMock.mockReturnValue({
    isDarkMode: false,
    preference: 'light',
    setPreference: setPreferenceMock,
  });
});

describe('NavigationThemeControl', () => {
  it('offers Dark Mode in light theme and picks it on click', () => {
    render(<NavigationThemeControl />);

    fireEvent.click(screen.getByRole('button', { name: /Dark Mode/ }));

    expect(setPreferenceMock).toHaveBeenCalledExactlyOnceWith('dark');
  });

  it('offers Light Mode in dark theme', () => {
    useThemeMock.mockReturnValue({
      isDarkMode: true,
      preference: 'dark',
      setPreference: setPreferenceMock,
    });

    render(<NavigationThemeControl />);

    expect(screen.getByRole('button', { name: /Light Mode/ })).not.toBeNull();
  });

  it.each([
    { label: 'Light Mode', next: 'light', preference: 'system' },
    { label: 'Dark Mode', next: 'dark', preference: 'light' },
    { label: 'System Mode', next: 'system', preference: 'dark' },
  ] as const)(
    'offers $label from $preference when the app follows the device',
    ({ label, next, preference }) => {
      useThemeMock.mockReturnValue({
        isDarkMode: true,
        isSystemThemeOffered: true,
        preference,
        setPreference: setPreferenceMock,
      });

      render(<NavigationThemeControl />);
      const button = screen.getByRole('button', { name: label });
      fireEvent.click(button);

      expect(button.dataset.icon).toBe(renderToStaticMarkup(THEME_ICONS[next]));

      expect(setPreferenceMock).toHaveBeenCalledExactlyOnceWith(next);
    },
  );

  it('shows a labelled button with no tooltip when expanded', () => {
    render(<NavigationThemeControl />);

    const button = screen.getByRole('button', { name: /Dark Mode/ });

    expect(button.dataset.iconOnly).toBe('false');
    expect(button.dataset.tooltip).toBe('none');
  });

  it('collapses to an icon-only button with a tooltip when collapsed', () => {
    collapsedPreferenceMock.mockReturnValue('collapsed');

    render(<NavigationThemeControl />);

    const button = screen.getByRole('button', { name: /Dark Mode/ });

    expect(button.dataset.iconOnly).toBe('true');
    expect(button.dataset.tooltip).toBe('Dark Mode');
  });

  it('sizes the button from the density preference', () => {
    sizePreferenceMock.mockReturnValue('compact');

    render(<NavigationThemeControl />);

    expect(screen.getByRole('button', { name: /Dark Mode/ }).dataset.size).toBe(
      'mini',
    );
  });

  it('fills the width of the open sidebar so the label fits at every density', () => {
    sizePreferenceMock.mockReturnValue('compact');

    render(<NavigationThemeControl />);

    expect(
      screen.getByRole('button', { name: /Dark Mode/ }).dataset.fillsWidth,
    ).toBe('true');
  });

  it('takes the box of a collapsed link in the collapsed sidebar', () => {
    collapsedPreferenceMock.mockReturnValue('collapsed');
    sizePreferenceMock.mockReturnValue('compact');

    render(<NavigationThemeControl />);

    expect(
      screen.getByRole('button', { name: /Dark Mode/ }).dataset.hasLinkBox,
    ).toBe('true');
  });
});
