import { describe, expect, it } from 'vite-plus/test';

import { isTouchClick } from './isTouchClick.util';

const createEvent = (pointerType: string) =>
  Object.assign(new Event('click'), { pointerType });

describe('isTouchClick', () => {
  it('recognises a touch pointer only', () => {
    expect(isTouchClick(createEvent('touch'))).toBe(true);
    expect(isTouchClick(createEvent('mouse'))).toBe(false);
    expect(isTouchClick(new Event('click'))).toBe(false);
  });
});
