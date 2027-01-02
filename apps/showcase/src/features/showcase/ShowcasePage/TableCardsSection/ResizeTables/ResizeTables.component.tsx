import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';

import {
  BORROWERS,
  FILL_COLUMNS,
  NOBODY,
  SHARED_COLUMNS,
} from './ResizeTables.constants';
import { styles } from './ResizeTables.stylex';

const EMPTY_NOTICE = {
  message: 'Everyone who borrowed a book has brought it back.',
  title: 'No overdue loans',
} as const;
const FEATURES = { columnMenu: true, resize: true } as const;

export const ResizeTables = () => (
  <>
    <div {...stylex.props(styles.box)}>
      <Table
        columns={SHARED_COLUMNS}
        columnWidthsKey='borrowers'
        features={FEATURES}
        layout='static'
        response={BORROWERS}
        title='Borrowers'
      />
    </div>
    <div {...stylex.props(styles.box)}>
      <Table
        columns={FILL_COLUMNS}
        columnWidthsKey='borrowers-wide-name'
        compactLayout='cards'
        features={FEATURES}
        layout='static'
        response={BORROWERS}
        title='Borrowers with a wide name'
        viewSwitchKey='borrowers'
      />
    </div>
    <div {...stylex.props(styles.box)}>
      <Table
        columns={SHARED_COLUMNS}
        emptyNotice={EMPTY_NOTICE}
        features={FEATURES}
        layout='static'
        response={NOBODY}
        title='Overdue borrowers'
      />
    </div>
  </>
);
