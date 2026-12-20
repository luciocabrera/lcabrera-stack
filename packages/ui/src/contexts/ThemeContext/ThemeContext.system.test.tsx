// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { use } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { stubDeviceColorScheme } from '#ui/utils/tests/stubDeviceColorScheme.util';

import type { ThemeProviderProps } from './ThemeContext.types';

import { ThemeContext } from './ThemeContext.context';
import { ThemeProvider } from './ThemeContext.provider';

const { setThemeCookieMock } = vi.hoisted(() => ({
  setThemeCookieMock: vi.fn(),
}));

vi.mock('#ui/utils/theme', () => ({ setThemeCookie: setThemeCookieMock }));

const ThemeProbe = () => {
  const context = use(ThemeContext);

  if (context === undefined) {
    throw new Error('Expected ThemeProvider to supply a context value');
  }

  const {
    isDarkMode,
    isSystemThemeOffered,
    preference,
    setPreference,
    theme,
    toggleTheme,
  } = context;

  return (
    <div>
      <output>
        {[preference, theme, isDarkMode, isSystemThemeOffered].join(' ')}
      </output>
      <button onClick={() => setPreference('system')} type='button'>
        system
      </button>
      <button onClick={() => setPreference('light')} type='button'>
        light
      </button>
      <button onClick={toggleTheme} type='button'>
        toggle
      </button>
    </div>
  );
};

type ProviderArgs = Omit<ThemeProviderProps, 'children'>;

const toTree = (args: ProviderArgs) => (
  <ThemeProvider {...args}>
    <ThemeProbe />
  </ThemeProvider>
);

const readStatus = () => screen.getByRole('status').textContent;

const press = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  setThemeCookieMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ThemeProvider with the system theme', () => {
  it.each(['light', 'dark'] as const)(
    'hydrates the light server markup on a %s device, then follows it',
    async (scheme) => {
      stubDeviceColorScheme(scheme);
      const tree = toTree({ defaultTheme: 'system' });
      const container = renderServerMarkup(tree);

      expect(readStatus()).toBe('system light false true');

      const { onRecoverableError, unmount } = await hydrateServerMarkup({
        container,
        tree,
      });

      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(readStatus()).toBe(
        `system ${scheme} ${String(scheme === 'dark')} true`,
      );

      unmount();
    },
  );

  it('follows the device while the page is open, and stops on unmount', () => {
    const device = stubDeviceColorScheme('light');
    const add = vi.spyOn(device.darkQuery, 'addEventListener');
    const remove = vi.spyOn(device.darkQuery, 'removeEventListener');
    const { unmount } = render(toTree({ defaultTheme: 'system' }));

    act(() => device.changeTo('dark'));
    expect(readStatus()).toBe('system dark true true');

    act(() => device.changeTo('light'));
    expect(readStatus()).toBe('system light false true');

    unmount();
    expect(add).toHaveBeenCalledTimes(1);
    expect(remove.mock.calls).toEqual(add.mock.calls);
  });

  it('is light where the browser cannot tell the scheme', () => {
    vi.stubGlobal('matchMedia', undefined);

    render(toTree({ defaultTheme: 'system' }));

    expect(readStatus()).toBe('system light false true');
  });

  it('puts a saved choice before the device', () => {
    stubDeviceColorScheme('dark');

    render(toTree({ defaultTheme: 'system', initialTheme: 'light' }));

    expect(readStatus()).toBe('light light false true');
  });

  it('goes back to the device when the reader picks system', () => {
    stubDeviceColorScheme('dark');
    render(
      toTree({ appId: 'shop', defaultTheme: 'system', initialTheme: 'light' }),
    );

    press('system');

    expect(readStatus()).toBe('system dark true true');
    expect(setThemeCookieMock).toHaveBeenCalledWith({
      appId: 'shop',
      preference: 'system',
    });
  });

  it('toggles away from what the device shows', () => {
    stubDeviceColorScheme('dark');
    render(toTree({ defaultTheme: 'system' }));

    press('toggle');

    expect(readStatus()).toBe('light light false true');
    expect(setThemeCookieMock).toHaveBeenCalledWith({
      appId: undefined,
      preference: 'light',
    });
  });

  it('keeps a fixed system theme on the device', () => {
    stubDeviceColorScheme('dark');
    render(
      toTree({
        defaultTheme: 'system',
        initialTheme: 'light',
        isThemeFixed: true,
      }),
    );

    press('light');

    expect(readStatus()).toBe('system dark true false');
    expect(setThemeCookieMock).not.toHaveBeenCalled();
  });

  it('never asks the device without the system theme', () => {
    const device = stubDeviceColorScheme('dark');

    render(toTree({}));

    expect(readStatus()).toBe('light light false false');
    expect(device.matchMedia).not.toHaveBeenCalled();
  });
});
