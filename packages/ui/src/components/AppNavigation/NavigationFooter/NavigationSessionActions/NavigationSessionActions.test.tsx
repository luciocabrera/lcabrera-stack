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

const { collapsedPreferenceMock, logoutRouteMock, sizePreferenceMock } =
  vi.hoisted(() => ({
    collapsedPreferenceMock: vi.fn<() => string | undefined>(() => {}),
    logoutRouteMock: vi.fn<() => string>(() => '/logout'),
    sizePreferenceMock: vi.fn<() => string | undefined>(() => {}),
  }));

type MockButtonProps = {
  readonly 'aria-label'?: string;
  readonly children: ReactNode;
  readonly customStylex?: object;
  readonly icon?: ReactNode;
  readonly isIconOnly?: boolean;
  readonly size?: string;
  readonly tooltipContent?: string;
  readonly type?: string;
};

vi.mock('#ui/components/Button', () => ({
  Button: ({
    'aria-label': ariaLabel,
    children,
    customStylex,
    icon,
    isIconOnly,
    size,
    tooltipContent = 'none',
    type,
  }: MockButtonProps) => (
    <button
      aria-label={ariaLabel}
      data-fills-width={String(customStylex === styles.footerButtonExpanded)}
      data-has-link-box={String(
        customStylex === getCompactControlStyle('mini'),
      )}
      data-icon-only={String(isIconOnly)}
      data-size={size}
      data-tooltip={tooltipContent}
      type={type === 'submit' ? 'submit' : 'button'}
    >
      {icon}
      {children}
    </button>
  ),
}));

vi.mock('#ui/contexts/AppConfigContext/selectors', () => ({
  useGetAppLogoutRoute: () => logoutRouteMock(),
}));

vi.mock('#ui/contexts/GlobalSettingsContext/selectors', () => ({
  useGetGlobalNavigationCollapsedPreference: () => collapsedPreferenceMock(),
  useGetGlobalNavigationSizePreference: () => sizePreferenceMock(),
}));

vi.mock('react-router', () => ({
  Form: ({
    action,
    children,
    method,
  }: {
    readonly action: string;
    readonly children: ReactNode;
    readonly method: string;
  }) => (
    <form action={action} data-method={method}>
      {children}
    </form>
  ),
}));

import { getCompactControlStyle } from '#ui/components/Navbar/utils/getCompactControlStyle.util';

import { styles } from '../../AppNavigation.stylex';
import { NavigationSessionActions } from './NavigationSessionActions.component';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  collapsedPreferenceMock.mockReset();
  collapsedPreferenceMock.mockReturnValue(undefined);
  logoutRouteMock.mockReset();
  logoutRouteMock.mockReturnValue('/logout');
  sizePreferenceMock.mockReset();
  sizePreferenceMock.mockReturnValue(undefined);
});

describe('NavigationSessionActions', () => {
  it('renders a POST form to the configured logout route with a submit button', () => {
    const { container } = render(<NavigationSessionActions />);

    const form = container.querySelector('form');
    expect(form?.getAttribute('action')).toBe('/logout');
    expect(form?.dataset.method).toBe('post');

    const button = screen.getByRole('button', { name: 'Log out' });
    expect(button.getAttribute('type')).toBe('submit');
    expect(button.dataset.iconOnly).toBe('false');
    expect(button.dataset.tooltip).toBe('none');
  });

  it('submits to the app-supplied logout route rather than a hard-coded one', () => {
    logoutRouteMock.mockReturnValue('/auth/sign-out');

    const { container } = render(<NavigationSessionActions />);

    expect(container.querySelector('form')?.getAttribute('action')).toBe(
      '/auth/sign-out',
    );
  });

  it('is icon-only with a tooltip when the sidebar is collapsed', () => {
    collapsedPreferenceMock.mockReturnValue('collapsed');

    render(<NavigationSessionActions />);

    const button = screen.getByRole('button', { name: 'Log out' });
    expect(button.dataset.iconOnly).toBe('true');
    expect(button.dataset.tooltip).toBe('Log out');
  });

  it('sizes the button from the density preference', () => {
    sizePreferenceMock.mockReturnValue('compact');

    render(<NavigationSessionActions />);

    expect(screen.getByRole('button', { name: 'Log out' }).dataset.size).toBe(
      'mini',
    );
  });

  it('fills the width of the open sidebar so the label fits at every density', () => {
    sizePreferenceMock.mockReturnValue('compact');

    render(<NavigationSessionActions />);

    expect(
      screen.getByRole('button', { name: 'Log out' }).dataset.fillsWidth,
    ).toBe('true');
  });

  it('takes the box of a collapsed link in the collapsed sidebar', () => {
    collapsedPreferenceMock.mockReturnValue('collapsed');
    sizePreferenceMock.mockReturnValue('compact');

    render(<NavigationSessionActions />);

    expect(
      screen.getByRole('button', { name: 'Log out' }).dataset.hasLinkBox,
    ).toBe('true');
  });

  it.each([
    { iconSize: '14', size: 'compact' },
    { iconSize: '16', size: 'small' },
    { iconSize: '20', size: undefined },
  ])(
    'draws an svg icon at the $size density link icon size instead of a font glyph',
    ({ iconSize, size }) => {
      sizePreferenceMock.mockReturnValue(size);

      render(<NavigationSessionActions />);

      const button = screen.getByRole('button', { name: 'Log out' });
      const icon = button.querySelector('svg');

      expect({
        emoji: /\p{Extended_Pictographic}/u.test(button.textContent),
        height: icon?.getAttribute('height'),
        label: button.textContent,
        width: icon?.getAttribute('width'),
      }).toStrictEqual({
        emoji: false,
        height: iconSize,
        label: 'Log out',
        width: iconSize,
      });
    },
  );
});
