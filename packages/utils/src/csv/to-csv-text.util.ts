import type { CsvValue } from './csv.types';

type ToCsvTextArgs = {
  readonly formatNumber: (value: number) => string;
  readonly shouldEscapeFormulas: boolean;
  readonly value: CsvValue;
};

const FORMULA_START = /^[=+\-@\t\r]/;

export const toCsvText = ({
  formatNumber,
  shouldEscapeFormulas,
  value,
}: ToCsvTextArgs) => {
  if (typeof value === 'number') return formatNumber(value);

  const text = String(value ?? '');

  return shouldEscapeFormulas && FORMULA_START.test(text) ? `'${text}` : text;
};
