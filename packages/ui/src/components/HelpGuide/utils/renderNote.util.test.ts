import { describe, expect, it } from 'vite-plus/test';

import { renderNote } from './renderNote.util';

describe('renderNote', () => {
  it('draws the note as its text', () => {
    expect(
      renderNote({
        index: 0,
        note: 'Empty rows are skipped.',
        topic: { id: 'import', title: 'Import' },
      }),
    ).toBe('Empty rows are skipped.');
  });
});
