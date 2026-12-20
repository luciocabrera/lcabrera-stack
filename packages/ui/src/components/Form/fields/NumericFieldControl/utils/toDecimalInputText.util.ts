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
  const [decimal = '.'] = getDecimalMarks({ locale });

  return toValueText(value).split('.').join(decimal);
};
