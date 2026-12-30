import { stripAccents } from '@lcabrera/utils/strings/strip-accents.util';

import type { TextFilter } from '#ui/types/filterOperators.types';

import { toCellText } from './toCellText.util';

type MatchesTextFilterArgs = {
  readonly filter: TextFilter;
  readonly isAccentSensitive?: boolean;
  readonly value: unknown;
};

export const matchesTextFilter = ({
  filter,
  isAccentSensitive = false,
  value,
}: MatchesTextFilterArgs) => {
  const { operator, value: needle } = filter;

  if (needle === '') return true;
  if ((value ?? undefined) === undefined) return false;

  const text = toCellText(value);
  const toFolded = (part: string) =>
    (isAccentSensitive ? part : stripAccents(part)).toLowerCase();
  const folded = toFolded(text);
  const foldedNeedle = toFolded(needle);

  switch (operator) {
    case 'contains': {
      return folded.includes(foldedNeedle);
    }
    case 'endsWith': {
      return folded.endsWith(foldedNeedle);
    }
    case 'notContains': {
      return !folded.includes(foldedNeedle);
    }
    case 'notEquals': {
      return text !== needle;
    }
    case 'startsWith': {
      return folded.startsWith(foldedNeedle);
    }
    default: {
      return text === needle;
    }
  }
};
