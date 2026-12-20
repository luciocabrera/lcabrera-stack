import { getDecimalMarks } from './getDecimalMarks.util';

type ParseDecimalInputArgs = {
  readonly locale: string;
  readonly text: string;
};

const POINT_DECIMAL = /^-?\d*\.?\d*$/u;

export const parseDecimalInput = ({ locale, text }: ParseDecimalInputArgs) => {
  const trimmed = text.trim();
  if (trimmed === '') return;

  const marks = getDecimalMarks({ locale });
  const pointed = marks.reduce(
    (current, mark) => current.replaceAll(mark, '.'),
    trimmed.replaceAll('\u{2212}', '-'),
  );
  const isPlainDecimal =
    POINT_DECIMAL.test(pointed) &&
    (marks.includes('.') || !trimmed.includes('.'));

  return Number(isPlainDecimal ? pointed : 'not a number');
};
