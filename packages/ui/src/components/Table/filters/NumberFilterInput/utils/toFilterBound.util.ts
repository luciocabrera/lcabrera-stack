import { parseDecimalInput } from '#ui/utils/decimalInput/parseDecimalInput.util';

type ToFilterBoundArgs = {
  readonly locale: string;
  readonly text: string;
};

export const toFilterBound = ({ locale, text }: ToFilterBoundArgs) => {
  const value = parseDecimalInput({ locale, text });

  return Number.isNaN(value) ? undefined : value;
};
