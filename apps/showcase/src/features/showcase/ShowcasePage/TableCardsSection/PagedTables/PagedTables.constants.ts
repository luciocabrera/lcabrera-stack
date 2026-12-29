import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { createEmptyColumnsState } from '@lcabrera/ui/components/Table/utils/createEmptyColumnsState.util';

import type { Loan } from './PagedTables.types';

import { readLoans } from './readLoans.util';

export const LOAN_PAGE_SIZE = 20;

export const LOAN_COLUMNS: readonly TableColumn<Loan>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { compact: 'title', key: 'title', label: 'Book' },
  { key: 'borrower', label: 'Borrower' },
  { key: 'shelf', label: 'Shelf' },
  { dataType: 'date', key: 'dueOn', label: 'Due on' },
];

export const LOAN_COLUMNS_STATE = createEmptyColumnsState<Loan>({
  columns: LOAN_COLUMNS,
});

export const FIRST_LOANS = Promise.resolve(
  readLoans({ limit: LOAN_PAGE_SIZE, skip: 0 }),
);
