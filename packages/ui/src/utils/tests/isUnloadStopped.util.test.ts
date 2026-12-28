// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { isUnloadStopped } from './isUnloadStopped.util';

const listener = (event: Event) => {
  event.preventDefault();
};

describe('isUnloadStopped', () => {
  it('is true only while a listener prevents the unload', () => {
    expect(isUnloadStopped()).toBe(false);

    globalThis.addEventListener('beforeunload', listener);
    expect(isUnloadStopped()).toBe(true);

    globalThis.removeEventListener('beforeunload', listener);
    expect(isUnloadStopped()).toBe(false);
  });
});
