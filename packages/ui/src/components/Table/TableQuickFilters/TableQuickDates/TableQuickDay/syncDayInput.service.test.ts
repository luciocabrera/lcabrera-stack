// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vite-plus/test';

import { syncDayInput } from './syncDayInput.service';

const createInput = (value: string) => {
  const write = vi.fn();
  const input = document.createElement('input');
  Object.defineProperty(input, 'value', { get: () => value, set: write });

  return { input, write };
};

describe('syncDayInput', () => {
  it('writes a day that differs from the one in the box', () => {
    const { input, write } = createInput('2026-05-01');

    syncDayInput({ day: '2026-05-02', input });

    expect(write).toHaveBeenCalledExactlyOnceWith('2026-05-02');
  });

  it('leaves a box alone that has the day already', () => {
    const { input, write } = createInput('2026-05-01');

    syncDayInput({ day: '2026-05-01', input });

    expect(write).not.toHaveBeenCalled();
  });

  it('does nothing without a box', () => {
    expect(() => {
      syncDayInput({ day: '2026-05-01', input: null });
    }).not.toThrow();
  });
});
