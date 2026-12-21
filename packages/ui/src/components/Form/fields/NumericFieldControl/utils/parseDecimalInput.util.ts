import { getDecimalMarks } from './getDecimalMarks.util';

const MINUS_SIGN = '\u{2212}';

type ParseDecimalInputArgs = {
  readonly locale: string;
  readonly text: string;
};

const DIGITS = /^\d*$/u;

export const parseDecimalInput = ({ locale, text }: ParseDecimalInputArgs) => {
  const trimmed = text.trim();
  if (trimmed === '') return;

  const marks = getDecimalMarks({ locale });
  const pointed = marks.reduce(
    (current, mark) => current.replaceAll(mark, '.'),
    trimmed.replaceAll(MINUS_SIGN, '-'),
  );
  const isPlainDecimal =
    (pointed.startsWith('-') ? pointed.slice(1) : pointed)
      .split('.')
      .every((part) => DIGITS.test(part)) &&
    (marks.includes('.') || !trimmed.includes('.'));

  return isPlainDecimal ? Number(pointed) : Number.NaN;
};
