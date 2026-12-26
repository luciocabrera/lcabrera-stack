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

import type { AppThemes, ThemeContextValue } from '#ui/types/theme.types';

import { NAMED_THEMES } from '#ui/utils/tests/namedThemesFixture.util';
import { stubDeviceColorScheme } from '#ui/utils/tests/stubDeviceColorScheme.util';
import { listThemeChoices } from '#ui/utils/theme/listThemeChoices.util';
import { pickedThemeStore } from '#ui/utils/theme/pickedTheme.store';

const { saveThemeKeyMock } = vi.hoisted(() => ({
  saveThemeKeyMock: vi.fn(),
}));

vi.mock('#ui/utils/theme/saveThemeKey.service', () => ({
  saveThemeKey: saveThemeKeyMock,
}));

import { NamedThemeProvider } from './NamedThemeContext.provider';
import { ThemeContext } from './ThemeContext.context';

type RenderArgs = {
  readonly savedKey?: string;
  readonly themes?: AppThemes;
};

const WITHOUT_SYSTEM: AppThemes = {
  defaultKey: 'paper',
  options: NAMED_THEMES.options,
};

const LIGHT_ONLY: AppThemes = {
  defaultKey: 'paper',
  options: NAMED_THEMES.options.slice(0, 1),
};

type ProbeProps = {
  readonly onContext: (context: ThemeContextValue | undefined) => void;
};

const Probe = ({ onContext }: ProbeProps) => {
  const context = use(ThemeContext);

  onContext(context);

  return (
    <div>
      <button
        onClick={() => context?.namedThemes?.chooseTheme('forest')}
        type='button'
      >
        forest
      </button>
      <button
        onClick={() => context?.namedThemes?.chooseTheme('removed')}
        type='button'
      >
        removed
      </button>
      <button onClick={() => context?.setPreference('system')} type='button'>
        system
      </button>
      <button onClick={() => context?.setTheme('dark')} type='button'>
        dark
      </button>
      <button onClick={() => context?.toggleTheme()} type='button'>
        toggle
      </button>
    </div>
  );
};

const renderProvider = ({ savedKey, themes = NAMED_THEMES }: RenderArgs) => {
  const onContext = vi.fn<ProbeProps['onContext']>();

  render(
    <NamedThemeProvider appId='my-app' savedKey={savedKey} themes={themes}>
      <Probe onContext={onContext} />
    </NamedThemeProvider>,
  );

  return () => onContext.mock.lastCall?.[0];
};

const press = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

beforeEach(() => {
  saveThemeKeyMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  pickedThemeStore.set('');
});

describe('NamedThemeProvider', () => {
  it('gives the chosen key, every choice, and the mode of the saved theme', () => {
    const readContext = renderProvider({ savedKey: 'ink' });

    expect(readContext()).toMatchObject({
      isDarkMode: true,
      isSystemThemeOffered: true,
      isThemeFixed: false,
      namedThemes: {
        chosenKey: 'ink',
        options: listThemeChoices(NAMED_THEMES),
      },
      preference: 'dark',
      theme: 'dark',
      themeOverrides: { dark: NAMED_THEMES.options[1]?.styles },
    });
  });

  it('starts on the default when nothing is saved, and offers no system without one', () => {
    const readContext = renderProvider({ themes: WITHOUT_SYSTEM });

    expect(readContext()).toMatchObject({
      isDarkMode: false,
      isSystemThemeOffered: false,
      namedThemes: { chosenKey: 'paper' },
      preference: 'light',
      theme: 'light',
    });
  });

  it('applies a picked theme at once and saves it under the app', () => {
    const readContext = renderProvider({});

    press('forest');

    expect(readContext()).toMatchObject({
      isDarkMode: true,
      namedThemes: { chosenKey: 'forest' },
    });
    expect(saveThemeKeyMock).toHaveBeenCalledExactlyOnceWith({
      appId: 'my-app',
      themeKey: 'forest',
    });
  });

  it('ignores a key the app did not register', () => {
    const readContext = renderProvider({ savedKey: 'ink' });

    press('removed');

    expect(readContext()?.namedThemes?.chosenKey).toBe('ink');
    expect(saveThemeKeyMock).not.toHaveBeenCalled();
  });

  it('follows the colour scheme of the option system names for the device', () => {
    const device = stubDeviceColorScheme('light');
    const readContext = renderProvider({ savedKey: 'system' });

    expect(readContext()).toMatchObject({
      isDarkMode: false,
      preference: 'system',
      theme: 'light',
    });

    act(() => device.changeTo('dark'));

    expect(readContext()).toMatchObject({
      isDarkMode: true,
      preference: 'system',
      theme: 'dark',
    });
  });

  it('takes the colour scheme of the named option over the scheme of the device', () => {
    stubDeviceColorScheme('light');
    const readContext = renderProvider({
      savedKey: 'system',
      themes: {
        ...NAMED_THEMES,
        system: { dark: 'ink', label: 'Device', light: 'forest' },
      },
    });

    expect(readContext()?.theme).toBe('dark');
  });

  it('follows the device when system names no registered option', () => {
    stubDeviceColorScheme('dark');
    const readContext = renderProvider({
      savedKey: 'system',
      themes: {
        ...NAMED_THEMES,
        system: { dark: 'removed', label: 'Device', light: 'removed' },
      },
    });

    expect(readContext()).toMatchObject({ isDarkMode: true, theme: 'dark' });
  });

  it('leaves the device alone while an option is chosen', () => {
    const device = stubDeviceColorScheme('dark');

    renderProvider({ savedKey: 'paper' });

    expect(device.matchMedia).not.toHaveBeenCalled();
  });

  it.each([
    { button: 'dark', chosenKey: 'forest', kind: 'the one system names' },
    { button: 'toggle', chosenKey: 'forest', kind: 'the one system names' },
    { button: 'system', chosenKey: 'system', kind: 'the device choice' },
  ])('picks $kind with $button', ({ button, chosenKey }) => {
    const readContext = renderProvider({});

    press(button);

    expect(readContext()?.namedThemes?.chosenKey).toBe(chosenKey);
  });

  it('toggles back to the light theme', () => {
    const readContext = renderProvider({ savedKey: 'ink' });

    press('toggle');

    expect(readContext()?.namedThemes?.chosenKey).toBe('paper');
  });

  it('picks the first option of the scheme when there is no system', () => {
    const readContext = renderProvider({ themes: WITHOUT_SYSTEM });

    press('dark');

    expect(readContext()?.namedThemes?.chosenKey).toBe('ink');
  });

  it.each(['dark', 'toggle', 'system'])(
    'does nothing with %s when no option fits',
    (button) => {
      const readContext = renderProvider({ themes: LIGHT_ONLY });

      press(button);

      expect(readContext()?.namedThemes?.chosenKey).toBe('paper');
      expect(saveThemeKeyMock).not.toHaveBeenCalled();
    },
  );
});
