import { describe, expect, it } from 'vite-plus/test';

import { isRouterSettled } from './isRouterSettled.util';

const IDLE: Parameters<typeof isRouterSettled>[0] = {
  fetchers: new Map(),
  navigation: { formMethod: undefined, state: 'idle' },
  revalidation: 'idle',
};

describe('isRouterSettled', () => {
  it('is true when nothing runs', () => {
    expect(isRouterSettled(IDLE)).toBe(true);
  });

  it('is false while a link loads', () => {
    expect(
      isRouterSettled({
        ...IDLE,
        navigation: { formMethod: undefined, state: 'loading' },
      }),
    ).toBe(false);
  });

  it('is false while a reload is pending', () => {
    expect(isRouterSettled({ ...IDLE, revalidation: 'loading' })).toBe(false);
  });
});
