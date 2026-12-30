// @vitest-environment jsdom

import { fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { holdContainerOffset } from './holdContainerOffset.util';

type HoldArgs = {
  readonly isPointerOwn?: boolean;
  readonly scrollHeight?: number;
  readonly startTop?: number;
};

const hold = ({
  isPointerOwn = false,
  scrollHeight = 0,
  startTop = 0,
}: HoldArgs = {}) => {
  const container = document.createElement('div');
  const list = document.createElement('div');
  const onRelease = vi.fn<() => void>();

  container.append(list);
  document.body.append(container);
  Object.defineProperty(container, 'scrollHeight', { value: scrollHeight });
  container.scrollTop = startTop;

  const stop = holdContainerOffset({
    container,
    onRelease,
    ...(isPointerOwn && { pointerTarget: container }),
    top: 900,
  });

  const addRow = async () => {
    list.append(document.createElement('p'));
    await Promise.resolve();
  };

  return { addRow, container, onRelease, stop };
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('holdContainerOffset', () => {
  it('sets the offset when a row is added, and again when rows replace it', async () => {
    const { addRow, container, onRelease } = hold();

    expect(container.scrollTop).toBe(0);

    await addRow();

    expect(container.scrollTop).toBe(900);

    container.scrollTop = 0;
    await addRow();

    expect(container.scrollTop).toBe(900);
    expect(onRelease).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'reached when the hold starts', startTop: 900 },
    { name: 'reached with a row', startTop: 0 },
  ])(
    'lets go when code scrolls away from an offset $name',
    async ({ startTop }) => {
      const { addRow, container, onRelease } = hold({
        scrollHeight: 2000,
        startTop,
      });

      if (startTop === 0) await addRow();

      container.scrollTop = 10;
      fireEvent.scroll(container);

      expect(onRelease).toHaveBeenCalledOnce();

      await addRow();
      fireEvent.wheel(container);

      expect(container.scrollTop).toBe(10);
      expect(onRelease).toHaveBeenCalledOnce();
    },
  );

  it('lets go when code scrolls away from an offset a scroll reached', () => {
    const { container, onRelease } = hold({ scrollHeight: 2000 });

    container.scrollTop = 900;
    fireEvent.scroll(container);

    expect(onRelease).not.toHaveBeenCalled();

    container.scrollTop = 10;
    fireEvent.scroll(container);

    expect(onRelease).toHaveBeenCalledOnce();
  });

  it('goes on while the content is too short for the offset', async () => {
    const { addRow, container, onRelease } = hold({
      scrollHeight: 400,
      startTop: 900,
    });

    container.scrollTop = 0;
    fireEvent.scroll(container);

    expect(onRelease).not.toHaveBeenCalled();

    await addRow();

    expect(container.scrollTop).toBe(900);
  });

  it('goes on when the offset was not reached yet', () => {
    const { container, onRelease } = hold({ scrollHeight: 2000 });

    container.scrollTop = 300;
    fireEvent.scroll(container);

    expect(onRelease).not.toHaveBeenCalled();
  });

  it('lets go when the reader acts, also where the event is stopped', async () => {
    const { addRow, container, onRelease } = hold();

    container.addEventListener('keydown', (event) => {
      event.stopPropagation();
    });
    fireEvent.keyDown(container);

    expect(onRelease).toHaveBeenCalledOnce();

    await addRow();

    expect(container.scrollTop).toBe(0);
  });

  it('goes on after a pointer elsewhere when the pointer counts in the container only', () => {
    const { container, onRelease } = hold({ isPointerOwn: true });

    fireEvent.wheel(document.body);
    fireEvent.pointerDown(document.body);

    expect(onRelease).not.toHaveBeenCalled();

    fireEvent.wheel(container);

    expect(onRelease).toHaveBeenCalledOnce();
  });

  it('goes on after a key that does not scroll', async () => {
    const { addRow, container } = hold();

    fireEvent.keyDown(container, { key: 'Alt' });
    fireEvent.keyDown(container, { altKey: true, key: 'ArrowRight' });
    await addRow();

    expect(container.scrollTop).toBe(900);
  });

  it('stops without a release', async () => {
    const { addRow, container, onRelease, stop } = hold();

    stop();
    fireEvent.wheel(container);
    await addRow();

    expect(container.scrollTop).toBe(0);
    expect(onRelease).not.toHaveBeenCalled();
  });
});
