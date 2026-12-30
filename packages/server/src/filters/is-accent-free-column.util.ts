import type { IgnoreAccents } from './filters.types.ts';

type IsAccentFreeColumnArgs = {
  readonly column: string;
  readonly ignoreAccents: IgnoreAccents;
};

export const isAccentFreeColumn = ({
  column,
  ignoreAccents,
}: IsAccentFreeColumnArgs) =>
  typeof ignoreAccents === 'boolean'
    ? ignoreAccents
    : ignoreAccents.includes(column);
