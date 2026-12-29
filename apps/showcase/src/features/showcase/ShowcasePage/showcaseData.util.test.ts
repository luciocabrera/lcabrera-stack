import { describe, expect, it, vi } from 'vite-plus/test';

import {
  FAKE_API_DELAY_MS,
  getTableDataPromise,
  resetTableDataPromise,
  SHOWCASE_COLUMNS_STATE,
} from './showcaseData.util';

const loadRows = async () => {
  vi.useFakeTimers();
  resetTableDataPromise();
  const pending = getTableDataPromise();
  await vi.advanceTimersByTimeAsync(FAKE_API_DELAY_MS);
  const response = await pending;
  vi.useRealTimers();
  return response;
};

const readFirstDays = async (zone: string) => {
  vi.stubEnv('TZ', zone);
  vi.resetModules();
  vi.useFakeTimers();
  const { getTableDataPromise: load } = await import('./showcaseData.util');
  const pending = load();
  await vi.advanceTimersByTimeAsync(FAKE_API_DELAY_MS);
  const { data } = await pending;
  vi.useRealTimers();
  vi.unstubAllEnvs();

  return data.slice(0, 200).map(({ col4 }) => col4);
};

describe('the mock table data', () => {
  it('gives every declared column a value, so none falls through to the empty string', async () => {
    const { data, total } = await loadRows();
    const [first] = data;
    const last = data.at(-1);

    expect(total).toBe(data.length);
    expect(first).toBeDefined();
    expect(Object.values(first ?? {}).filter((cell) => cell === '')).toEqual(
      [],
    );
    expect(Object.values(last ?? {}).filter((cell) => cell === '')).toEqual([]);
  });

  it('spans the primitive shapes the column types produce', async () => {
    const { data } = await loadRows();
    const [first = {}] = data;
    const kinds = new Set(Object.values(first).map((cell) => typeof cell));

    expect(kinds).toEqual(new Set(['boolean', 'number', 'string']));
    expect(new Set(data.map(({ col3 }) => col3))).toEqual(
      new Set([false, true]),
    );
    expect(data.slice(3, 4).map(({ col6 }) => col6)).toEqual([15]);
  });

  it('labels the columns by their position, from one', () => {
    const labels = SHOWCASE_COLUMNS_STATE.columns.map(({ label }) => label);

    expect(labels).toHaveLength(20);
    expect(labels.slice(0, 2)).toEqual(['Column 1', 'Column 2']);
  });

  it('has whole words and no negative amounts', async () => {
    const { data } = await loadRows();

    expect(data.every(({ col2 }) => String(col2).length === 8)).toBe(true);
    expect(data.every(({ col5 }) => !String(col5).includes('-'))).toBe(true);
  });

  it('is the same on a server and in a browser of another time zone', async () => {
    expect(await readFirstDays('Pacific/Auckland')).toEqual(
      await readFirstDays('UTC'),
    );
  });
});
