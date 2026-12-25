import { describe, expect, it } from 'vite-plus/test';

import { assignAgendaLanes } from './assignAgendaLanes.util';

describe('assignAgendaLanes', () => {
  it.each([
    { case: 'nothing', expected: [], intervals: [] },
    {
      case: 'one interval',
      expected: [{ lane: 0, lanes: 1 }],
      intervals: [{ end: 30, start: 0 }],
    },
    {
      case: 'two that overlap',
      expected: [
        { lane: 0, lanes: 2 },
        { lane: 1, lanes: 2 },
      ],
      intervals: [
        { end: 60, start: 0 },
        { end: 90, start: 30 },
      ],
    },
    {
      case: 'two that touch',
      expected: [
        { lane: 0, lanes: 1 },
        { lane: 0, lanes: 1 },
      ],
      intervals: [
        { end: 30, start: 0 },
        { end: 60, start: 30 },
      ],
    },
    {
      case: 'a chain that reuses a freed lane',
      expected: [
        { lane: 0, lanes: 2 },
        { lane: 1, lanes: 2 },
        { lane: 0, lanes: 2 },
        { lane: 0, lanes: 1 },
      ],
      intervals: [
        { end: 60, start: 0 },
        { end: 120, start: 30 },
        { end: 90, start: 60 },
        { end: 150, start: 120 },
      ],
    },
    {
      case: 'three at once, given out of order',
      expected: [
        { lane: 2, lanes: 3 },
        { lane: 0, lanes: 3 },
        { lane: 1, lanes: 3 },
      ],
      intervals: [
        { end: 40, start: 20 },
        { end: 60, start: 0 },
        { end: 50, start: 10 },
      ],
    },
  ])('lays out $case', ({ expected, intervals }) => {
    expect(assignAgendaLanes(intervals)).toEqual(expected);
  });
});
