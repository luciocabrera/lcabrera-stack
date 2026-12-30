import { TableLayout } from '@lcabrera/ui/components/Table/TableLayout';
import * as stylex from '@stylexjs/stylex';

import type { Loan, LoanPage } from './PagedTables.types';

import {
  FIRST_LOANS,
  LOAN_COLUMNS_STATE,
  LOAN_PAGE_SIZE,
} from './PagedTables.constants';
import { styles } from './PagedTables.stylex';
import { readLoans } from './readLoans.util';

const renderLoans = (args: {
  readonly shouldFillHeight: boolean;
  readonly title: string;
  readonly viewSwitchKey?: string;
}) => (
  <TableLayout<Loan, LoanPage>
    columnsState={LOAN_COLUMNS_STATE}
    compactLayout='cards'
    dataPromise={FIRST_LOANS}
    dataSelector={({ data }) => data}
    dataTotalSelector={({ total }) => total}
    features={{ toolbar: true }}
    layout='static'
    metaState={{
      loadMorePageSize: LOAN_PAGE_SIZE,
      title: { plural: args.title, singular: args.title },
    }}
    onLoadMore={({ limit, skip }) =>
      Promise.resolve(readLoans({ limit, skip }))
    }
    shouldFillHeight={args.shouldFillHeight}
    viewSwitchKey={args.viewSwitchKey}
  />
);

export const PagedTables = () => (
  <>
    <div data-testid='loans-page' {...stylex.props(styles.list)}>
      {renderLoans({ shouldFillHeight: false, title: 'Loans' })}
    </div>
    <div data-testid='loans-box' {...stylex.props(styles.list, styles.fill)}>
      {renderLoans({
        shouldFillHeight: true,
        title: 'Loans in a box',
        viewSwitchKey: 'loans-box',
      })}
    </div>
  </>
);
