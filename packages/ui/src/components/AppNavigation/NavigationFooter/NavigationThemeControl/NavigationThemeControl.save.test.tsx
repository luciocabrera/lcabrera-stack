// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { AppProvidersProps } from '#ui/components/AppProviders/AppProviders.types';
import type { ThemeMode, ThemePreference } from '#ui/types/theme.types';

import { AppProviders } from '#ui/components/AppProviders';
import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';
import { useTheme } from '#ui/hooks/useTheme.hook';

import { NavigationThemeControl } from './NavigationThemeControl.component';

vi.unmock('#ui/hooks/useTheme.hook');

type RenderControlArgs = {
  readonly defaultTheme?: AppProvidersProps['defaultTheme'];
  readonly onThemeChange?: AppProvidersProps['onThemeChange'];
  readonly theme?: ThemeMode;
};

const fetchMock = vi.fn<
  (input: string, init: { readonly body: FormData }) => Promise<Response>
>(() => Promise.resolve(new Response(undefined)));

const ThemeOnScreen = () => <output>{useTheme().theme}</output>;

const renderControl = async ({
  defaultTheme,
  onThemeChange,
  theme,
}: RenderControlArgs) => {
  const router = createMemoryRouter([
    {
      element: (
        <AppProviders defaultTheme={defaultTheme} onThemeChange={onThemeChange}>
          <NavigationThemeControl />
          <ThemeOnScreen />
        </AppProviders>
      ),
      id: 'root',
      loader: () => ({ theme }),
      path: '/',
    },
  ]);

  render(<RouterProvider router={router} />);

  return screen.findByRole('button');
};

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

describe('NavigationThemeControl saving', () => {
  it('hands the chosen theme to onThemeChange and posts nothing', async () => {
    const onThemeChange = vi.fn<(preference: ThemePreference) => void>();
    const button = await renderControl({ onThemeChange });

    fireEvent.click(button);

    expect(onThemeChange).toHaveBeenCalledExactlyOnceWith('dark');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('hands onThemeChange the preference, not the mode on screen', async () => {
    const onThemeChange = vi.fn<(preference: ThemePreference) => void>();
    const button = await renderControl({
      defaultTheme: 'system',
      onThemeChange,
      theme: 'dark',
    });

    fireEvent.click(button);

    expect(onThemeChange).toHaveBeenCalledExactlyOnceWith('system');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    {
      onThemeChange: vi.fn<(preference: ThemePreference) => void>(),
      with: 'with',
    },
    { onThemeChange: undefined, with: 'without' },
  ])(
    'puts the chosen theme on the page at once $with onThemeChange',
    async ({ onThemeChange }) => {
      const button = await renderControl({ onThemeChange });

      fireEvent.click(button);

      expect(screen.getByRole('status').textContent).toBe('dark');
      expect(screen.getByRole('button', { name: /Light Mode/ })).toBeDefined();
    },
  );

  it('posts the chosen theme to the persist-cookie action without onThemeChange', async () => {
    const button = await renderControl({});

    fireEvent.click(button);

    expect(fetchMock).toHaveBeenCalledOnce();

    const [input, init] = fetchMock.mock.calls[0] ?? [];

    expect(input).toBe(PERSIST_COOKIE_ACTION);
    expect(init?.body.get('entries')).toBe(
      JSON.stringify([
        {
          key: 'theme',
          searchParamKey: '',
          searchParamValue: '',
          value: 'dark',
        },
      ]),
    );
  });
});
