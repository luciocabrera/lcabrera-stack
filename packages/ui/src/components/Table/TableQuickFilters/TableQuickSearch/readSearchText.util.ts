import type { ColumnFilter } from '#ui/types/filterOperators.types';

export const readSearchText = (filter: ColumnFilter | undefined) =>
  filter?.type === 'text' && filter.operator === 'contains' ? filter.value : '';
