// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { restoreEarlyTextarea } from './restoreEarlyTextarea.service';

const EARLY = { selectionEnd: 3, selectionStart: 1, text: 'typed' };

describe('restoreEarlyTextarea', () => {
  it('puts the text and the cursor back', () => {
    const control = document.createElement('textarea');

    restoreEarlyTextarea({ control, early: EARLY });

    expect({
      selectionEnd: control.selectionEnd,
      selectionStart: control.selectionStart,
      text: control.value,
    }).toEqual(EARLY);
  });

  it('leaves any other control alone', () => {
    const control = document.createElement('input');

    restoreEarlyTextarea({ control, early: EARLY });

    expect(control.value).toBe('');
  });
});
