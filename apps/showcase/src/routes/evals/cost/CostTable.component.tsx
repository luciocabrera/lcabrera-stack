import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';

import type { CostTableProps } from './EvalsCost.types';

import { EVALS_TABLE_FEATURES } from '../constants/evalsDashboard.constants';
import { COST_TABLE_COLUMNS } from './EvalsCost.constants';
import { styles } from './EvalsCost.stylex';

export const CostTable = ({ density, rows, title }: CostTableProps) => (
  <div {...stylex.props(styles.tableRegion)}>
    <Table
      columns={COST_TABLE_COLUMNS}
      density={density}
      features={EVALS_TABLE_FEATURES}
      layout='static'
      response={rows}
      shouldFillHeight
      title={title}
    />
  </div>
);
