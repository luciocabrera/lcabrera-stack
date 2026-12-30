import type { IgnoreAccents } from '../filters/filters.types.ts';

type AssertIgnoreAccentsArgs = {
  readonly columns: readonly string[];
  readonly ignoreAccents: IgnoreAccents;
};

export const assertIgnoreAccents = ({
  columns,
  ignoreAccents,
}: AssertIgnoreAccentsArgs) => {
  if (typeof ignoreAccents === 'boolean') return;

  const unknown = ignoreAccents.find((column) => !columns.includes(column));

  if (unknown !== undefined) {
    throw new RangeError(
      `ignoreAccents names the column "${unknown}", which is not one of the allowed columns.`,
    );
  }
};
