import type { QueryFilter } from '../db/query-builder/query-builder.types.ts';
import type { TextFilter } from './filters.types.ts';

export type ToTextQueryFiltersArgs = {
  readonly column: string;
  readonly filter: TextFilter;
  /** Makes every operator but `equals` and `notEquals` compare without accents. */
  readonly ignoreAccents?: boolean;
};

export const toTextQueryFilters = ({
  column,
  filter,
  ignoreAccents = false,
}: ToTextQueryFiltersArgs): readonly QueryFilter[] => {
  const { operator, value } = filter;

  if (value === '') {
    return [];
  }

  const accents = ignoreAccents ? { ignoreAccents } : {};

  switch (operator) {
    case 'contains': {
      return [{ ...accents, column, operator: 'ilike', value: `%${value}%` }];
    }
    case 'endsWith': {
      return [{ ...accents, column, operator: 'ilike', value: `%${value}` }];
    }
    case 'notContains': {
      return [
        { ...accents, column, operator: 'notIlike', value: `%${value}%` },
      ];
    }
    case 'notEquals': {
      return [{ column, operator: 'neq', value }];
    }
    case 'startsWith': {
      return [{ ...accents, column, operator: 'ilike', value: `${value}%` }];
    }
    default: {
      return [{ column, operator: 'eq', value }];
    }
  }
};
