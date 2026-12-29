import type { Loan, LoanPage } from './PagedTables.types';

type ReadLoansArgs = { readonly limit: number; readonly skip: number };

const TOTAL = 50;
const BORROWERS = ['Robin de Vries', 'Sam Okafor', 'Alex Moreau'];
const SHELVES = ['History', 'Travel', 'Poetry', 'Gardening'];

const toLoan = (index: number): Loan => ({
  borrower: BORROWERS[index % BORROWERS.length] ?? '',
  dueOn: `2027-01-${String((index % 28) + 1).padStart(2, '0')}`,
  id: index + 1,
  shelf: SHELVES[index % SHELVES.length] ?? '',
  title: `Book ${String(index + 1)}`,
});

export const readLoans = ({ limit, skip }: ReadLoansArgs): LoanPage => ({
  data: Array.from(
    { length: Math.max(0, Math.min(limit, TOTAL - skip)) },
    (_, offset) => toLoan(skip + offset),
  ),
  total: TOTAL,
});
