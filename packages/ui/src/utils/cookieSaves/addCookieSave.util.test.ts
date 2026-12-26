import { describe, expect, it } from 'vite-plus/test';

import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

import type { CookieSave, CookieSaveRun } from './cookieSaves.types';

import { addCookieSave } from './addCookieSave.util';

const send = async () => undefined;

const sorting = (searchParamValue: string) => ({
  key: 'table-sorting',
  searchParamKey: 'sorting',
  searchParamValue,
  value: searchParamValue,
});

const filters = { searchParamKey: 'filters', searchParamValue: 'open' };
const theme = buildPersistCookieEntry({ key: 'theme', value: 'dark' });

const toSave = (save: Partial<CookieSave>): CookieSave => ({
  entries: [],
  page: '/orders',
  send,
  shouldRevalidate: false,
  ...save,
});

const RUN: CookieSaveRun = {
  ...toSave({ entries: [sorting('asc'), filters, theme] }),
  hasOverlap: false,
  inFlight: 1,
};

describe('addCookieSave', () => {
  it('starts a run with a lone save', () => {
    const save = toSave({ entries: [theme] });

    expect(addCookieSave({ run: undefined, save })).toEqual({
      ...save,
      hasOverlap: false,
      inFlight: 1,
    });
  });

  it('replaces the entry a newer save writes again and keeps the others', () => {
    const save = toSave({ entries: [sorting('desc')] });

    expect(addCookieSave({ run: RUN, save })).toEqual({
      ...save,
      entries: [filters, theme, sorting('desc')],
      hasOverlap: true,
      inFlight: 2,
    });
  });

  it('keeps an entry that shares only its cookie or only its search param', () => {
    const cookieOnly = buildPersistCookieEntry({
      key: 'table-sorting',
      value: 'desc',
    });
    const paramOnly = { searchParamKey: 'sorting', searchParamValue: 'desc' };
    const save = toSave({ entries: [cookieOnly, paramOnly] });

    expect(addCookieSave({ run: RUN, save }).entries).toEqual([
      ...RUN.entries,
      cookieOnly,
      paramOnly,
    ]);
  });

  it('drops the search params of the page the reader left', () => {
    const save = toSave({ entries: [], page: '/reports' });

    expect(addCookieSave({ run: RUN, save })).toMatchObject({
      entries: [
        buildPersistCookieEntry({ key: 'table-sorting', value: 'asc' }),
        theme,
      ],
      page: '/reports',
    });
  });

  it.each([
    { earlier: false, expected: false, later: false },
    { earlier: true, expected: true, later: false },
    { earlier: false, expected: true, later: true },
  ])(
    'revalidates $expected after $earlier and $later',
    ({ earlier, expected, later }) => {
      expect(
        addCookieSave({
          run: { ...RUN, shouldRevalidate: earlier },
          save: toSave({ shouldRevalidate: later }),
        }).shouldRevalidate,
      ).toBe(expected);
    },
  );
});
