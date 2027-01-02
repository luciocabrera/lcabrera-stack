import { describe, expect, it } from 'vite-plus/test';

import { readSavedTableChoice } from './readSavedTableChoice.util';

const choices = { undefined: ['other'], visits: ['guest'] };

describe('readSavedTableChoice', () => {
  it('reads what was saved for the table', () => {
    expect(readSavedTableChoice({ choices, choicesKey: 'visits' })).toEqual([
      'guest',
    ]);
  });

  it('reads nothing for a table that saves no choices', () => {
    expect(
      readSavedTableChoice({ choices, choicesKey: undefined }),
    ).toBeUndefined();
  });

  it('reads nothing before a first choice was saved', () => {
    expect(
      readSavedTableChoice({ choices: undefined, choicesKey: 'visits' }),
    ).toBeUndefined();
  });
});
