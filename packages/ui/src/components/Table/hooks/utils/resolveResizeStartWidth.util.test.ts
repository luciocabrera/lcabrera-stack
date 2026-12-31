// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { resolveResizeStartWidth } from './resolveResizeStartWidth.util';

type CreateHandleArgs = {
  readonly drawnWidth?: number;
  readonly parentTag?: 'div' | 'th';
};

const createHandle = ({
  drawnWidth = 164,
  parentTag = 'th',
}: CreateHandleArgs) => {
  const parent = document.createElement(parentTag);
  const handle = document.createElement('div');
  Object.defineProperty(parent, 'offsetWidth', { value: drawnWidth });
  parent.append(handle);

  return handle;
};

describe('resolveResizeStartWidth', () => {
  it('is the drawn width of a column that grows with its content', () => {
    expect(
      resolveResizeStartWidth({
        currentWidth: 76,
        handle: createHandle({}),
        isContentSized: true,
      }),
    ).toBe(164);
  });

  it.each([false, undefined])(
    'is the given width of any other column (%s)',
    (isContentSized) => {
      expect(
        resolveResizeStartWidth({
          currentWidth: 76,
          handle: createHandle({}),
          isContentSized,
        }),
      ).toBe(76);
    },
  );

  it.each([
    { args: { parentTag: 'div' }, place: 'outside a header cell' },
    { args: { drawnWidth: 0 }, place: 'in a cell that is not laid out' },
  ] as const)('is the given width for a handle $place', ({ args }) => {
    expect(
      resolveResizeStartWidth({
        currentWidth: 76,
        handle: createHandle(args),
        isContentSized: true,
      }),
    ).toBe(76);
  });
});
