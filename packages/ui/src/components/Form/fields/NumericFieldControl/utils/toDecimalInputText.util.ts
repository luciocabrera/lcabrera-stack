import { getDecimalMarks } from './getDecimalMarks.util';
import { toValueText } from './toValueText.util';

type ToDecimalInputTextArgs = {
  readonly locale: string;
  readonly value: unknown;
};

export const toDecimalInputText = ({
  locale,
  value,
}: ToDecimalInputTextArgs) => {
  const text = toValueText(value);
  const [decimal = '.'] = getDecimalMarks({ locale });

  return /^-?\d+\.\d+$/u.test(text) ? text.split('.').join(decimal) : text;
};
