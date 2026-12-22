import { describe, expect, it } from 'vite-plus/test';

import { hasNotesHeading } from './hasNotesHeading.util';

const STEPS = ['Press Import.'];

describe('hasNotesHeading', () => {
  it('shows the heading when always, with or without steps', () => {
    expect([
      hasNotesHeading({ notesHeading: 'always', steps: [] }),
      hasNotesHeading({ notesHeading: 'always', steps: STEPS }),
    ]).toStrictEqual([true, true]);
  });

  it('never shows the heading when never, with or without steps', () => {
    expect([
      hasNotesHeading({ notesHeading: 'never', steps: [] }),
      hasNotesHeading({ notesHeading: 'never', steps: STEPS }),
    ]).toStrictEqual([false, false]);
  });

  it('shows the heading when withSteps only if there are steps', () => {
    expect([
      hasNotesHeading({ notesHeading: 'withSteps', steps: [] }),
      hasNotesHeading({ notesHeading: 'withSteps', steps: STEPS }),
    ]).toStrictEqual([false, true]);
  });
});
