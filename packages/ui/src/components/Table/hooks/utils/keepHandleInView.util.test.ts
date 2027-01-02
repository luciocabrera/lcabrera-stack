import { afterEach, expect, it, vi } from 'vite-plus/test';

import { keepHandleInView } from './keepHandleInView.util';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('scrolls to the handle in the next frame, no further than needed', () => {
  const frames: (() => void)[] = [];
  const scrollIntoView = vi.fn();

  vi.stubGlobal('requestAnimationFrame', (frame: () => void) => {
    frames.push(frame);
  });
  keepHandleInView({ scrollIntoView } as unknown as HTMLElement);

  expect(scrollIntoView).not.toHaveBeenCalled();
  frames[0]?.();
  expect(scrollIntoView).toHaveBeenCalledWith({
    behavior: 'instant',
    block: 'nearest',
    inline: 'nearest',
  });
});

it('does nothing where an element cannot scroll into view, as in jsdom', () => {
  const requestFrame = vi.fn();

  vi.stubGlobal('requestAnimationFrame', requestFrame);
  keepHandleInView({} as HTMLElement);

  expect(requestFrame).not.toHaveBeenCalled();
});
