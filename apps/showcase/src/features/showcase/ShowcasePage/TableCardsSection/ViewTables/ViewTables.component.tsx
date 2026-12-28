import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';

import {
  CHECKLIST_COLUMNS,
  REPAIR_COLUMNS,
  REPAIRS,
} from './ViewTables.constants';
import { styles } from './ViewTables.stylex';

export const ViewTables = () => (
  <>
    <div {...stylex.props(styles.box)}>
      <Table
        columns={CHECKLIST_COLUMNS}
        compactLayout='cards'
        features={{ columnMenu: true, toolbar: true }}
        layout='static'
        response={REPAIRS}
        title='Repairs'
        viewSwitchKey='repairs'
      />
    </div>
    <div {...stylex.props(styles.box, styles.narrow)}>
      <Table
        columns={REPAIR_COLUMNS}
        compactLayout='cards'
        layout='static'
        response={REPAIRS}
        title='Repairs in a narrow box'
        viewSwitchKey='repairs-narrow'
      />
    </div>
  </>
);
