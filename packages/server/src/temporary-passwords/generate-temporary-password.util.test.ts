import { describe, expect, it } from 'vite-plus/test';

import { generateTemporaryPassword } from './generate-temporary-password.util.ts';
import { TEMPORARY_PASSWORD_WORDS } from './temporary-passwords.constants.ts';

const SHAPE = /^([a-z]+)-([a-z]+)-(\d+)$/;

const split = (password: string) => {
  const [, first = '', second = '', digits = ''] = SHAPE.exec(password) ?? [];

  return { digits, words: [first, second] };
};

const draw = (generate: () => string) => Array.from({ length: 200 }, generate);

describe('generateTemporaryPassword', () => {
  it('joins two words of the default list and four digits with hyphens', () => {
    const password = generateTemporaryPassword();
    const { digits, words } = split(password);

    expect(password).toMatch(SHAPE);
    expect(digits).toHaveLength(4);
    expect(TEMPORARY_PASSWORD_WORDS).toEqual(expect.arrayContaining(words));
  });

  it('takes the word list and the digit count as options', () => {
    const password = generateTemporaryPassword({
      digits: 6,
      words: ['north'],
    });

    expect(password).toMatch(/^north-north-\d{6}$/);
  });

  it('draws both words and every digit at random', () => {
    const passwords = draw(() =>
      generateTemporaryPassword({ digits: 1, words: ['east', 'west'] }),
    );

    expect(new Set(passwords.map((password) => password.slice(0, 9)))).toEqual(
      new Set(['east-east', 'east-west', 'west-east', 'west-west']),
    );
    expect(new Set(passwords.map((password) => password.at(-1)))).toEqual(
      new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']),
    );
  });

  it('draws every word of the list', () => {
    const words = ['amber', 'cedar', 'dune'];
    const drawn = draw(() =>
      split(generateTemporaryPassword({ words })).words.join(' '),
    );

    expect(new Set(drawn.join(' ').split(' '))).toEqual(new Set(words));
  });

  it.each([0, -1, 2.5, Number.NaN])('refuses %s digits', (digits) => {
    expect(() => generateTemporaryPassword({ digits })).toThrow(
      'digits must be a whole number',
    );
  });

  it('refuses an empty word list', () => {
    expect(() => generateTemporaryPassword({ words: [] })).toThrow(
      new RangeError('words must hold at least one word.'),
    );
  });
});

describe('TEMPORARY_PASSWORD_WORDS', () => {
  it('holds distinct lower-case words with no accent and no i, l or o', () => {
    expect(TEMPORARY_PASSWORD_WORDS.length).toBeGreaterThanOrEqual(200);
    expect(new Set(TEMPORARY_PASSWORD_WORDS).size).toBe(
      TEMPORARY_PASSWORD_WORDS.length,
    );
    expect(
      TEMPORARY_PASSWORD_WORDS.filter((word) => !/^[a-hjkmnp-z]+$/.test(word)),
    ).toEqual([]);
  });
});
