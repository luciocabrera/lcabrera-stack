import { getDecimalMarks } from './getDecimalMarks.util';

type ParseDecimalInputArgs = {
  readonly locale: string;
  readonly text: string;
};

const DIGITS = /^\d*$/u;

const MINUS_SIGNS = ['-', '\u{2212}'];

export const parseDecimalInput = ({ locale, text }: ParseDecimalInputArgs) => {
  const trimmed = text.trim();
  if (trimmed === '') return;

  const marks = getDecimalMarks({ locale });
  if (trimmed.includes('.') && !marks.includes('.')) return NaN;

  const pointed = marks.reduce(
    (current, mark) => current.replaceAll(mark, '.'),
    trimmed,
  );
  const isNegative = MINUS_SIGNS.some((sign) => pointed.startsWith(sign));
  const unsigned = isNegative ? pointed.slice(1) : pointed;
  const [whole = '', fraction = '', ...rest] = unsigned.split('.');
  const isDecimal =
    rest.length === 0 &&
    `${whole}${fraction}` !== '' &&
    DIGITS.test(whole) &&
    DIGITS.test(fraction);
  if (!isDecimal) return NaN;

  return Number(`${isNegative ? '-' : ''}${whole || '0'}.${fraction || '0'}`);
};
