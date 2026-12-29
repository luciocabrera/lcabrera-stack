import type { TableQuickFilter } from '../Table.types';

export type DeclaredQuickFilter = Omit<TableQuickFilter, 'columnKey'> & {
  readonly columnKey: string;
};
