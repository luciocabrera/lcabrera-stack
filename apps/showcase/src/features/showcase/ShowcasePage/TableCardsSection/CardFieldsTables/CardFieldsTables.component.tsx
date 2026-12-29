import { Table } from '@lcabrera/ui/components/Table';
import { TableLayout } from '@lcabrera/ui/components/Table/TableLayout';
import * as stylex from '@stylexjs/stylex';

import type { Visit, VisitPage } from './CardFieldsTables.types';

import {
  FIRST_VISITS,
  VISIT_CARD_FIELDS,
  VISIT_COLUMNS,
  VISIT_COLUMNS_STATE,
  VISIT_PAGE_SIZE,
} from './CardFieldsTables.constants';
import { styles } from './CardFieldsTables.stylex';
import { readVisits } from './readVisits.util';

const PAGED_TITLE = 'All visits';

export const CardFieldsTables = () => (
  <>
    <div data-testid='visits' {...stylex.props(styles.box)}>
      <Table
        cardFields={VISIT_CARD_FIELDS}
        columns={VISIT_COLUMNS}
        compactBelow='56rem'
        compactLayout='cards'
        features={{ columnMenu: true, toolbar: true }}
        layout='static'
        response={readVisits({ limit: 4, skip: 0 }).data}
        title='Visits'
        viewSwitchKey='visits'
      />
    </div>
    <div data-testid='visits-paged' {...stylex.props(styles.box, styles.paged)}>
      <TableLayout<Visit, VisitPage>
        cardFields={VISIT_CARD_FIELDS}
        columnsState={VISIT_COLUMNS_STATE}
        compactLayout='cards'
        dataPromise={FIRST_VISITS}
        dataSelector={({ data }) => data}
        dataTotalSelector={({ total }) => total}
        features={{ toolbar: true }}
        layout='static'
        metaState={{
          loadMorePageSize: VISIT_PAGE_SIZE,
          title: { plural: PAGED_TITLE, singular: PAGED_TITLE },
        }}
        onLoadMore={({ limit, skip }) =>
          Promise.resolve(readVisits({ limit, skip }))
        }
        shouldFillHeight
      />
    </div>
  </>
);
