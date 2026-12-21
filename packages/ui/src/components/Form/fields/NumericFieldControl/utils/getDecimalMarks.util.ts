import { getNumberFormatter } from '@lcabrera/utils/formatters/get-number-formatter.util';

type GetDecimalMarksArgs = {
  readonly locale: string;
};

type ReadPartArgs = {
  readonly parts: readonly Intl.NumberFormatPart[];
  readonly type: Intl.NumberFormatPartTypes;
};

const readPart = ({ parts, type }: ReadPartArgs) =>
  parts.find((part) => part.type === type)?.value;

export const getDecimalMarks = ({ locale }: GetDecimalMarksArgs) => {
  const parts = getNumberFormatter({ locale }).formatToParts(1_234_567.8);
  const decimal = readPart({ parts, type: 'decimal' }) ?? '.';
  const isPointFree =
    decimal !== '.' && readPart({ parts, type: 'group' }) !== '.';

  return isPointFree ? [decimal, '.'] : [decimal];
};
