import { TableLayout } from '@lcabrera/ui/components/Table/TableLayout';
import * as stylex from '@stylexjs/stylex';

import type { WorkshopCost } from './GroupedTables.types';

import {
  COST_COLUMNS_STATE,
  COST_GROUPING,
  COST_RENDERERS,
  COSTS,
} from './GroupedTables.constants';
import { styles } from './GroupedTables.stylex';

const renderCosts = (title: string) => (
  <TableLayout<WorkshopCost, readonly WorkshopCost[]>
    cellRenderers={COST_RENDERERS}
    columnsState={COST_COLUMNS_STATE}
    compactLayout='cards'
    dataPromise={COSTS}
    features={{ toolbar: true }}
    groupingState={COST_GROUPING}
    layout='static'
    metaState={{ title: { plural: title, singular: title } }}
  />
);

export const GroupedTables = () => (
  <>
    <div data-testid='costs-table' {...stylex.props(styles.list)}>
      {renderCosts('Costs by workshop')}
    </div>
    <div
      data-testid='costs-cards'
      {...stylex.props(styles.list, styles.narrow)}
    >
      {renderCosts('Costs by workshop in a narrow box')}
    </div>
  </>
);
