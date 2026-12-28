// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { pressInOpenDialog } from './pressInOpenDialog.util';

afterEach(cleanup);

describe('pressInOpenDialog', () => {
  it('presses the button with that text in the open dialog only', async () => {
    const onClosed = vi.fn();
    const onOther = vi.fn();
    const onYes = vi.fn();
    render(
      <>
        <dialog>
          <button onClick={onClosed} type='button'>
            Yes
          </button>
        </dialog>
        <dialog open>
          <button onClick={onOther} type='button'>
            No
          </button>
          <button onClick={onYes} type='button'>
            Yes
          </button>
        </dialog>
      </>,
    );

    await pressInOpenDialog('Yes');

    expect(onYes).toHaveBeenCalledOnce();
    expect(onOther).not.toHaveBeenCalled();
    expect(onClosed).not.toHaveBeenCalled();
  });

  it('refuses two open dialogs', async () => {
    render(
      <>
        <dialog open>
          <button type='button'>Yes</button>
        </dialog>
        <dialog open />
      </>,
    );

    await expect(pressInOpenDialog('Yes')).rejects.toThrow('2 open dialogs');
  });
});
