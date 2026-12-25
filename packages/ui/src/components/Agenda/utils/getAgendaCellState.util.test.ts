import { describe, expect, it } from 'vite-plus/test';

import { getAgendaCellState } from './getAgendaCellState.util';

describe('getAgendaCellState', () => {
  it.each([
    { expected: 'free', hasWallTime: true, isBusy: false, isOpen: true },
    { expected: 'busy', hasWallTime: true, isBusy: true, isOpen: true },
    { expected: 'closed', hasWallTime: true, isBusy: true, isOpen: false },
    { expected: 'closed', hasWallTime: false, isBusy: false, isOpen: true },
  ])(
    'calls a slot $expected when it has a wall time: $hasWallTime, is busy: $isBusy and is open: $isOpen',
    ({ expected, hasWallTime, isBusy, isOpen }) => {
      expect(getAgendaCellState({ hasWallTime, isBusy, isOpen })).toBe(
        expected,
      );
    },
  );
});
