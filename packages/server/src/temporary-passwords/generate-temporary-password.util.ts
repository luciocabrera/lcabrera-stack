import { randomInt } from 'node:crypto';

import type { TemporaryPasswordShape } from './temporary-passwords.types.ts';

import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import {
  TEMPORARY_PASSWORD_DIGITS,
  TEMPORARY_PASSWORD_WORDS,
} from './temporary-passwords.constants.ts';

const DIGIT_COUNT = 10;

export const generateTemporaryPassword = ({
  digits = TEMPORARY_PASSWORD_DIGITS,
  words = TEMPORARY_PASSWORD_WORDS,
}: TemporaryPasswordShape = {}) => {
  assertWholeNumber({ name: 'digits', value: digits });

  if (words.length === 0) {
    throw new RangeError('words must hold at least one word.');
  }

  const pickWord = () => String(words[randomInt(words.length)]);
  const number = Array.from({ length: digits }, () =>
    String(randomInt(DIGIT_COUNT)),
  ).join('');

  return `${pickWord()}-${pickWord()}-${number}`;
};
