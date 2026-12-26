import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { scheduleUntilAborted } from './scheduleUntilAborted.util';

const DELAY_MS = 100;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('scheduleUntilAborted', () => {
  it.each([
    { name: 'a live signal', signal: new AbortController().signal },
    { name: 'no signal', signal: undefined },
  ])('runs the callback once after the delay with $name', ({ signal }) => {
    const callback = vi.fn();

    scheduleUntilAborted({ callback, delayMs: DELAY_MS, signal });
    vi.advanceTimersByTime(DELAY_MS - 1);
    expect(callback).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('clears the timer when the signal aborts', () => {
    const controller = new AbortController();

    scheduleUntilAborted({
      callback: vi.fn(),
      delayMs: DELAY_MS,
      signal: controller.signal,
    });
    expect(vi.getTimerCount()).toBe(1);

    controller.abort();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('starts no timer on a signal that has already aborted', () => {
    scheduleUntilAborted({
      callback: vi.fn(),
      delayMs: DELAY_MS,
      signal: AbortSignal.abort(),
    });

    expect(vi.getTimerCount()).toBe(0);
  });
});
