import { TableLayout } from '@lcabrera/ui/components/Table/TableLayout';
import { Link } from 'react-router';

import type {
  Loan,
  LoanPage,
} from '@/features/showcase/ShowcasePage/TableCardsSection/PagedTables/PagedTables.types';

import {
  FIRST_LOANS,
  LOAN_COLUMNS_STATE,
  LOAN_PAGE_SIZE,
} from '@/features/showcase/ShowcasePage/TableCardsSection/PagedTables/PagedTables.constants';
import { readLoans } from '@/features/showcase/ShowcasePage/TableCardsSection/PagedTables/readLoans.util';

const COLUMNS_STATE = {
  ...LOAN_COLUMNS_STATE,
  columns: LOAN_COLUMNS_STATE.columns.map((column) =>
    column.key === 'title'
      ? {
          ...column,
          render: ({ title }: Loan) => <Link to='/swatches'>{title}</Link>,
        }
      : column,
  ),
};

const TITLE = 'Loans';

export const Loans = () => (
  <TableLayout<Loan, LoanPage>
    columnsState={COLUMNS_STATE}
    compactLayout='cards'
    dataPromise={FIRST_LOANS}
    dataSelector={({ data }) => data}
    dataTotalSelector={({ total }) => total}
    features={{ toolbar: true }}
    layout='static'
    metaState={{
      loadMorePageSize: LOAN_PAGE_SIZE,
      title: { plural: TITLE, singular: TITLE },
    }}
    onLoadMore={async ({ limit, skip }) => {
      await new Promise((resolve) => {
        setTimeout(resolve, 200);
      });

      return readLoans({ limit, skip });
    }}
  />
);
