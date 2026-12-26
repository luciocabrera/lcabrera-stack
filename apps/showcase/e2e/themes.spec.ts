import type { Page } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

const PAGE = '/swatches';

const SAVE_REQUEST = '**/_action/persist-cookie';

const THEME_COOKIE = 'react-router-theme';

type CountChangesArgs = { readonly from: Tokens; readonly to: Tokens };

type OpenArgs = {
  readonly page: Page;
  readonly saved?: string;
};

type ThemeOnElement = { readonly scheme: string; readonly tokens: Tokens };

type Tokens = Readonly<Record<string, string>>;

const openWith = async ({ page, saved }: OpenArgs) => {
  if (saved !== undefined) {
    const url = it.info().project.use.baseURL ?? '';

    await page
      .context()
      .addCookies([{ name: THEME_COOKIE, url, value: saved }]);
  }

  await page.goto(PAGE);
};

const readTheme = async (page: Page) => {
  const [html, surface] = await page.getByRole('main').evaluate(
    (main) =>
      [document.documentElement, main].map((element) => ({
        scheme: getComputedStyle(element).colorScheme,
        tokens: Object.fromEntries(
          [...element.computedStyleMap()]
            .filter(([name]) => /^--x[a-z0-9]+$/u.test(name))
            .map(([name, values]) => [
              name,
              [...values].join(' ').replaceAll(/\s/gu, ''),
            ]),
        ),
      })) as [ThemeOnElement, ThemeOnElement],
  );

  return { html, surface };
};

const countChanges = ({ from, to }: CountChangesArgs) =>
  Object.keys(from).filter((name) => from[name] !== to[name]).length;

const readCookie = async (page: Page) => {
  const cookies = await page.context().cookies();

  return cookies.find(({ name }) => name === THEME_COOKIE)?.value;
};

const pickerOf = (page: Page) =>
  page.getByRole('combobox', { exact: true, name: 'Theme' });

const waitForHydration = (page: Page) =>
  page.waitForFunction(() =>
    Object.keys(document.querySelector('select') ?? {}).some((key) =>
      key.startsWith('__reactProps'),
    ),
  );

it.describe('the first paint, without JavaScript', () => {
  it.use({ javaScriptEnabled: false });

  for (const { device, saved, scheme } of [
    { device: 'dark', saved: undefined, scheme: 'light' },
    { device: 'dark', saved: 'removed', scheme: 'light' },
    { device: 'dark', saved: 'sand', scheme: 'light' },
    { device: 'light', saved: 'dark', scheme: 'dark' },
    { device: 'light', saved: 'dusk', scheme: 'dark' },
    { device: 'light', saved: 'system', scheme: 'light dark' },
    { device: 'dark', saved: 'system', scheme: 'light dark' },
  ] as const) {
    it(`has the theme of the cookie ${saved ?? '(none)'} on html and on the app, on a ${device} device`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: device });
      await openWith({ page, saved });

      const { html, surface } = await readTheme(page);

      expect(Object.keys(html.tokens).length).toBeGreaterThan(0);
      expect(surface).toEqual(html);
      expect(html.scheme).toBe(scheme);
    });
  }

  it('keeps the built-in value of every token a theme leaves out', async ({
    page,
  }) => {
    const read = async (saved: string) => {
      await openWith({ page, saved });
      const { html } = await readTheme(page);

      return html.tokens;
    };
    const light = await read('light');
    const dark = await read('dark');

    await page.emulateMedia({ colorScheme: 'dark' });

    expect(await read('light')).toEqual(light);
    expect(await read('system')).toEqual(dark);
    expect(countChanges({ from: light, to: await read('sand') })).toBe(5);

    await page.emulateMedia({ colorScheme: 'light' });

    expect(await read('system')).toEqual(light);
    expect(countChanges({ from: dark, to: await read('dusk') })).toBe(3);
  });
});

it('changes html and the app with one pick, loads nothing, and keeps it after a reload', async ({
  page,
}) => {
  await openWith({ page });
  await waitForHydration(page);

  const before = await readTheme(page);
  const requests: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());

    if (
      request.isNavigationRequest() ||
      /\.data$|persist-cookie/u.test(pathname)
    ) {
      requests.push(pathname);
    }
  });

  await pickerOf(page).selectOption({ label: 'Dusk' });

  const picked = await readTheme(page);

  expect(picked.html.scheme).toBe('dark');
  expect(picked.surface).toEqual(picked.html);
  expect(picked.html.tokens).not.toEqual(before.html.tokens);

  await expect.poll(() => readCookie(page)).toBe('dusk');
  expect(requests).toEqual(['/_action/persist-cookie']);

  await page.reload();

  expect(await readTheme(page)).toEqual(picked);
  await expect(pickerOf(page)).toHaveValue('dusk');
});

it('saves the last of three quick picks, and skips the one between', async ({
  page,
}) => {
  const { promise: released, resolve: release } =
    Promise.withResolvers<undefined>();
  const saves: string[] = [];

  await page.route(SAVE_REQUEST, async (route) => {
    saves.push(
      /"value":"(?<key>\w+)"/u.exec(route.request().postData() ?? '')?.groups
        ?.key ?? '',
    );
    await released;
    await route.continue();
  });

  await openWith({ page });
  await waitForHydration(page);
  await pickerOf(page).selectOption({ label: 'Dusk' });
  await pickerOf(page).selectOption({ label: 'Dark' });
  await pickerOf(page).selectOption({ label: 'Sand' });
  await expect.poll(() => saves).toEqual(['dusk']);

  release(undefined);

  await expect.poll(() => readCookie(page)).toBe('sand');
  expect(saves).toEqual(['dusk', 'sand']);

  await page.reload();

  await expect(pickerOf(page)).toHaveValue('sand');
});
