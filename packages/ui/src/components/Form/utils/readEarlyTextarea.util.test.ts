// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { readEarlyTextarea } from './readEarlyTextarea.util';

const mountControl = (tag: 'input' | 'textarea') => {
  const control = document.createElement(tag);
  control.id = 'notes';
  control.value = 'typed';
  control.setSelectionRange(1, 3);
  document.body.append(control);
};

const readNotes = () =>
  readEarlyTextarea({ fieldId: 'notes', servedText: 'served' });

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('readEarlyTextarea', () => {
  it('reads what a textarea holds in place of its served text, and its cursor', () => {
    mountControl('textarea');

    expect(readNotes()).toEqual({
      selectionEnd: 3,
      selectionStart: 1,
      text: 'typed',
    });
    expect(
      readEarlyTextarea({ fieldId: 'notes', servedText: 'typed' }),
    ).toBeUndefined();
  });

  it('leaves an input to the layout effect', () => {
    mountControl('input');

    expect(readNotes()).toBeUndefined();
  });

  it('reads nothing while the field has no control, or on a server', () => {
    expect(readNotes()).toBeUndefined();

    vi.stubGlobal('document', undefined);
    const text = readNotes();
    vi.unstubAllGlobals();

    expect(text).toBeUndefined();
  });
});
