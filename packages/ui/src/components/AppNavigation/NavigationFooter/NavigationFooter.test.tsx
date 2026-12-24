// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const {
  isAuthEnabledMock,
  isThemeFixedMock,
  navigationFooterMock,
  sizePreferenceMock,
} = vi.hoisted(() => ({
  isAuthEnabledMock: vi.fn<() => boolean>(() => false),
  isThemeFixedMock: vi.fn<() => boolean>(() => false),
  navigationFooterMock: vi.fn<() => ReactNode>(),
  sizePreferenceMock: vi.fn<() => string | undefined>(() => {}),
}));

vi.mock('#ui/components/SidePanel', () => ({
  SidePanelFooter: ({ children }: { readonly children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock('#ui/contexts/AppConfigContext/selectors', () => ({
  useGetAppNavigationFooter: () => navigationFooterMock(),
  useGetIsAuthEnabled: () => isAuthEnabledMock(),
}));

vi.mock('#ui/contexts/GlobalSettingsContext/selectors', () => ({
  useGetGlobalNavigationCollapsedPreference: () => {},
  useGetGlobalNavigationSizePreference: () => sizePreferenceMock(),
}));

vi.mock('#ui/hooks/useTheme.hook', () => ({
  useTheme: () => ({ isThemeFixed: isThemeFixedMock() }),
}));

vi.mock('./NavigationThemeControl/NavigationThemeControl.component', () => ({
  NavigationThemeControl: () => <div data-testid='theme-control'>theme</div>,
}));

vi.mock(
  './NavigationSessionActions/NavigationSessionActions.component',
  () => ({
    NavigationSessionActions: () => (
      <div data-testid='session-actions'>session</div>
    ),
  }),
);

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from '../AppNavigation.stylex';
import { NavigationFooter } from './NavigationFooter.component';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  isAuthEnabledMock.mockReset();
  isAuthEnabledMock.mockReturnValue(false);
  isThemeFixedMock.mockReset();
  isThemeFixedMock.mockReturnValue(false);
  navigationFooterMock.mockReset();
  sizePreferenceMock.mockReset();
  sizePreferenceMock.mockReturnValue(undefined);
});

const DENSITY_STYLES = [
  ['compact', styles.footerDensityCompact],
  ['large', styles.footerDensityLarge],
] as const;

const footerContentInsets = () => {
  const content = screen.getByTestId('theme-control').parentElement;

  if (!content) throw new Error('The footer content is not rendered.');

  return DENSITY_STYLES.filter(([, style]) =>
    hasStylexStyle({ element: content, style }),
  ).map(([size]) => size);
};

describe('NavigationFooter', () => {
  it('renders the theme control by default', () => {
    render(<NavigationFooter />);

    expect(screen.getByTestId('theme-control').textContent).toBe('theme');
  });

  it('omits the session actions when the app has no session', () => {
    render(<NavigationFooter />);

    expect(screen.queryByTestId('session-actions')).toBeNull();
  });

  it('renders the session actions when the app declared auth is enabled', () => {
    isAuthEnabledMock.mockReturnValue(true);

    render(<NavigationFooter />);

    expect(screen.getByTestId('session-actions').textContent).toBe('session');
  });

  it('leaves the theme control out when the app keeps one theme', () => {
    isAuthEnabledMock.mockReturnValue(true);
    isThemeFixedMock.mockReturnValue(true);

    render(<NavigationFooter />);

    expect(screen.queryByTestId('theme-control')).toBeNull();
    expect(screen.getByTestId('session-actions')).not.toBeNull();
  });

  it('renders no footer when it has nothing to hold', () => {
    isThemeFixedMock.mockReturnValue(true);

    const { container } = render(<NavigationFooter />);

    expect(container.childElementCount).toBe(0);
  });

  it('renders the app content after the controls', () => {
    navigationFooterMock.mockReturnValue(
      <p data-testid='app-footer'>footer</p>,
    );

    render(<NavigationFooter />);

    expect(screen.getByTestId('theme-control').nextElementSibling).toBe(
      screen.getByTestId('app-footer'),
    );
  });

  it('renders a footer for the app content alone when it has no controls', () => {
    isThemeFixedMock.mockReturnValue(true);
    navigationFooterMock.mockReturnValue(
      <p data-testid='app-footer'>footer</p>,
    );

    render(<NavigationFooter />);

    expect(screen.getByTestId('app-footer').textContent).toBe('footer');
    expect(screen.queryByTestId('theme-control')).toBeNull();
  });

  it('renders no footer when the app content is empty and there are no controls', () => {
    isThemeFixedMock.mockReturnValue(true);
    navigationFooterMock.mockReturnValue(false);

    const { container } = render(<NavigationFooter />);

    expect(container.childElementCount).toBe(0);
  });

  it.each(['compact', 'large'] as const)(
    'insets its content like the links at the %s density',
    (size) => {
      sizePreferenceMock.mockReturnValue(size);

      render(<NavigationFooter />);

      expect(footerContentInsets()).toStrictEqual([size]);
    },
  );

  it.each(['medium', 'small', undefined])(
    'keeps the side panel footer inset at the %s density',
    (size) => {
      sizePreferenceMock.mockReturnValue(size);

      render(<NavigationFooter />);

      expect(footerContentInsets()).toStrictEqual([]);
    },
  );
});
