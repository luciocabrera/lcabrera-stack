// @vitest-environment jsdom

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { saveThemeKey } from './saveThemeKey.service';

type SavedEntry = { readonly key: string; readonly value: string };

type SaveInit = {
  readonly body: { readonly get: (name: string) => string };
  readonly keepalive: boolean;
};

type SentSave = SavedEntry & {
  readonly answer: () => void;
  readonly fail: () => void;
};

const jar = new Map<string, string>();

const sent: SentSave[] = [];

const answerLater = (...args: readonly [string, SaveInit]) => {
  const [, { body }] = args;
  const { promise, reject, resolve } = Promise.withResolvers<Response>();

  const entries = JSON.parse(body.get('entries')) as SavedEntry[];

  for (const { key, value } of entries) {
    sent.push({
      answer: () => {
        jar.set(key, value);
        resolve(new Response());
      },
      fail: () => {
        reject(new TypeError('Failed to fetch'));
      },
      key,
      value,
    });
  }

  return promise;
};

const fetchMock = vi.fn(answerLater);

const pick = (themeKey: string) => saveThemeKey({ appId: 'my-app', themeKey });

const listSent = () => sent.map(({ value }) => value);

beforeEach(() => {
  jar.clear();
  sent.length = 0;
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('saveThemeKey', () => {
  it('posts the key as a named theme, with a request that outlives the page', async () => {
    globalThis.history.replaceState(undefined, '', '/orders?page=2');

    const saved = pick('forest');

    sent[0]?.answer();
    await saved;

    const [input, init] = fetchMock.mock.calls[0] ?? [];

    expect(input).toBe('/_action/persist-cookie');
    expect(init).toMatchObject({ keepalive: true, method: 'POST' });
    expect(init?.body.get('currentUrl')).toBe('/orders?page=2');
    expect(init?.body.get('entries')).toBe(
      JSON.stringify([
        {
          isNamedTheme: true,
          key: 'my-app-theme',
          searchParamKey: '',
          searchParamValue: '',
          value: 'forest',
        },
      ]),
    );
  });

  it('sends the last of several quick picks after the first is answered, and skips the ones between', async () => {
    const saved = pick('paper');

    void pick('ink');
    void pick('forest');

    expect(listSent()).toEqual(['paper']);

    sent[0]?.answer();
    await vi.waitFor(() => {
      expect(listSent()).toEqual(['paper', 'forest']);
    });
    sent[1]?.answer();
    await saved;

    expect(jar).toEqual(new Map([['my-app-theme', 'forest']]));
    expect(listSent()).toEqual(['paper', 'forest']);
  });

  it('sends a pick that waited for a save that failed, and the next one at once', async () => {
    const saved = pick('ink');

    void pick('forest');
    sent[0]?.fail();
    await vi.waitFor(() => {
      expect(listSent()).toEqual(['ink', 'forest']);
    });
    sent[1]?.fail();

    await expect(saved).resolves.toBeUndefined();

    const next = pick('paper');

    expect(listSent()).toEqual(['ink', 'forest', 'paper']);

    sent[2]?.answer();
    await next;

    expect(jar.get('my-app-theme')).toBe('paper');
  });

  it('saves the next pick after one that could not be sent at all', async () => {
    fetchMock.mockImplementationOnce(() => {
      throw new TypeError('No fetch here');
    });

    await expect(pick('ink')).rejects.toThrow('No fetch here');

    const next = pick('forest');

    expect(listSent()).toEqual(['forest']);

    sent[0]?.answer();
    await next;

    expect(jar.get('my-app-theme')).toBe('forest');
  });

  it('sends the waiting pick when the reader leaves the page, once', async () => {
    const saved = pick('ink');

    void pick('forest');
    globalThis.dispatchEvent(new Event('pagehide'));

    expect(listSent()).toEqual(['ink', 'forest']);

    globalThis.dispatchEvent(new Event('pagehide'));
    for (const { answer } of sent) answer();
    await saved;
    globalThis.dispatchEvent(new Event('pagehide'));

    expect(listSent()).toEqual(['ink', 'forest']);
  });

  it('does not hold back the save of another app', async () => {
    const saves = [
      pick('ink'),
      saveThemeKey({ appId: 'other-app', themeKey: 'forest' }),
    ];

    expect(sent.map(({ key }) => key)).toEqual([
      'my-app-theme',
      'other-app-theme',
    ]);

    for (const { answer } of sent) answer();
    await Promise.all(saves);
  });
});
