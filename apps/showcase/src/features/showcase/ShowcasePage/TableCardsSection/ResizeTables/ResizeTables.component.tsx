import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';

import {
  BORROWERS,
  FILL_COLUMNS,
  SHARED_COLUMNS,
} from './ResizeTables.constants';
import { styles } from './ResizeTables.stylex';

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
  </>
);
