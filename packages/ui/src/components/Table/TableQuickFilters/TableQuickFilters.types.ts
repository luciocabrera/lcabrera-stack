import type { TableQuickFilter } from '../Table.types';

export type DeclaredQuickFilter = Omit<TableQuickFilter, 'columnKey'> & {
  readonly columnKey: string;
};

export type QuickFilterChoice = {
  readonly columnKey: string;
  readonly isShown: boolean;
};
