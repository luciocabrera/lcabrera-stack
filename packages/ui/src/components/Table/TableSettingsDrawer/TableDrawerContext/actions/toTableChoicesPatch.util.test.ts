import { describe, expect, it } from 'vite-plus/test';

import { toTableChoicesPatch } from './toTableChoicesPatch.util';

const current = {
  areSortSignsShown: true,
  quickActions: ['view'],
  view: 'adaptive',
} as const;

const presentation = {
  offeredActions: ['view', 'sortSigns'],
  quickActionDefaults: ['view'],
  quickActionsKey: 'orders',
  sortSignKey: 'orders',
  viewMode: 'cards',
  viewSwitchKey: 'orders',
} as const;

const saved = {
  quickActions: { visits: [] },
  sortSigns: { visits: 'hidden' },
  views: { visits: 'table' },
} as const;

describe('toTableChoicesPatch', () => {
  it.each([
    { draft: {}, expected: {}, what: 'nothing without a change' },
    {
      draft: { view: 'table' },
      expected: { views: { orders: 'table', visits: 'table' } },
      what: 'only the view',
    },
    {
      draft: { view: 'cards' },
      expected: { views: { visits: 'table' } },
      what: 'no view where the table starts in it',
    },
    {
      draft: { areSortSignsShown: false },
      expected: { sortSigns: { orders: 'hidden', visits: 'hidden' } },
      what: 'only the hidden signs',
    },
    {
      draft: { quickActions: ['sortSigns'] },
      expected: { quickActions: { orders: ['sortSigns'], visits: [] } },
      what: 'other quick actions, as many as before',
    },
    {
      draft: { quickActions: [] },
      expected: { quickActions: { orders: [], visits: [] } },
      what: 'quick actions that are turned off',
    },
  ] as const)('has $what', ({ draft, expected }) => {
    expect(
      toTableChoicesPatch({
        current,
        draft: { ...current, ...draft },
        presentation,
        saved,
      }),
    ).toStrictEqual(expected);
  });

  it('forgets the hidden signs once they are shown again', () => {
    expect(
      toTableChoicesPatch({
        current: { ...current, areSortSignsShown: false },
        draft: current,
        presentation,
        saved: { sortSigns: { orders: 'hidden', visits: 'hidden' } },
      }),
    ).toStrictEqual({ sortSigns: { visits: 'hidden' } });
  });

  it('forgets the quick actions that are the default again', () => {
    expect(
      toTableChoicesPatch({
        current: { ...current, quickActions: [] },
        draft: current,
        presentation: {
          ...presentation,
          offeredActions: ['view'],
          quickActionDefaults: ['sortSigns', 'view'],
        },
        saved: { quickActions: { orders: [] } },
      }),
    ).toStrictEqual({ quickActions: {} });
  });

  it('has nothing for a table without a name to save under', () => {
    expect(
      toTableChoicesPatch({
        current,
        draft: { areSortSignsShown: false, quickActions: [], view: 'table' },
        presentation: {
          ...presentation,
          quickActionsKey: undefined,
          sortSignKey: undefined,
          viewSwitchKey: undefined,
        },
        saved,
      }),
    ).toStrictEqual({});
  });
});
