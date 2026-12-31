import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';

import {
  BY_PROMISED_DAY,
  CHECKLIST_COLUMNS,
  REPAIR_COLUMNS,
  REPAIRS,
} from './ViewTables.constants';
import { styles } from './ViewTables.stylex';

const QUICK_ACTIONS = ['view', 'sortSigns'] as const;

export const ViewTables = () => (
  <>
    <div {...stylex.props(styles.box)}>
      <Table
        activeFilterChips='all'
        columns={CHECKLIST_COLUMNS}
        compactLayout='cards'
        features={{ columnMenu: true, toolbar: true }}
        initialSorting={BY_PROMISED_DAY}
        layout='static'
        quickActions={QUICK_ACTIONS}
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
        quickActions={QUICK_ACTIONS}
        response={REPAIRS}
        title='Repairs in a narrow box'
        viewSwitchKey='repairs-narrow'
      />
    </div>
  </>
);
