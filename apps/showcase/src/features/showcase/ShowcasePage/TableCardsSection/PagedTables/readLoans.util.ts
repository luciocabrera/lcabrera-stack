import type { Loan, LoanPage } from './PagedTables.types';

type ReadLoansArgs = { readonly limit: number; readonly skip: number };

const TOTAL = 50;

const toLoan = (index: number): Loan => ({
  borrower: `Reader ${String((index % 3) + 1)}`,
  dueOn: `2027-01-${String((index % 28) + 1).padStart(2, '0')}`,
  id: index + 1,
  shelf: `Shelf ${String((index % 4) + 1)}`,
  title: `Book ${String(index + 1)}`,
});

export const readLoans = ({ limit, skip }: ReadLoansArgs): LoanPage => ({
  data: Array.from(
    { length: Math.max(0, Math.min(limit, TOTAL - skip)) },
    (_, offset) => toLoan(skip + offset),
  ),
  total: TOTAL,
});
