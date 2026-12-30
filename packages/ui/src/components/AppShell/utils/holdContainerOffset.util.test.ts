// @vitest-environment jsdom

import { fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { holdContainerOffset } from './holdContainerOffset.util';

const hold = () => {
  const container = document.createElement('div');
  const list = document.createElement('div');
  const onRelease = vi.fn<() => void>();

  container.append(list);
  document.body.append(container);

  const stop = holdContainerOffset({ container, onRelease, top: 900 });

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
  it('sets the offset when a row is added, and is done once', async () => {
    const { addRow, container, onRelease } = hold();

    expect(container.scrollTop).toBe(0);

    await addRow();

    expect(container.scrollTop).toBe(900);
    expect(onRelease).toHaveBeenCalledOnce();

    container.scrollTop = 10;
    await addRow();
    fireEvent.wheel(container);

    expect(container.scrollTop).toBe(10);
    expect(onRelease).toHaveBeenCalledOnce();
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
