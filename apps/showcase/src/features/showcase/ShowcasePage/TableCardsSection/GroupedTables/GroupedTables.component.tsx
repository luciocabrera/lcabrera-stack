import { TableLayout } from '@lcabrera/ui/components/Table/TableLayout';
import * as stylex from '@stylexjs/stylex';

import type { RenderCostsArgs, WorkshopCost } from './GroupedTables.types';

import {
  COST_COLUMNS_STATE,
  COST_GROUPING,
  COST_RENDERERS,
  COSTS,
  STATE_COSTS,
  STATE_GROUPING,
  TOTALS_GROUPING,
} from './GroupedTables.constants';
import { styles } from './GroupedTables.stylex';

const renderCosts = ({
  dataPromise = COSTS,
  grouping,
  settings,
  title,
}: RenderCostsArgs) => (
  <TableLayout<WorkshopCost, readonly WorkshopCost[]>
    cellRenderers={COST_RENDERERS}
    columnsState={COST_COLUMNS_STATE}
    compactLayout='cards'
    dataPromise={dataPromise}
    features={{ toolbar: true }}
    groupingState={grouping}
    layout='static'
    metaState={{ ...settings, title: { plural: title, singular: title } }}
  />
);

export const GroupedTables = () => (
  <>
    <div data-testid='costs-table' {...stylex.props(styles.list)}>
      {renderCosts({ grouping: COST_GROUPING, title: 'Costs by workshop' })}
    </div>
    <div
      data-testid='costs-cards'
      {...stylex.props(styles.list, styles.narrow)}
    >
      {renderCosts({
        grouping: COST_GROUPING,
        title: 'Costs by workshop in a narrow box',
      })}
    </div>
    <div data-testid='costs-one-heading' {...stylex.props(styles.list)}>
      {renderCosts({
        grouping: TOTALS_GROUPING,
        settings: { measureHeadings: 'column' },
        title: 'Costs by workshop with one heading each',
      })}
    </div>
    <div data-testid='costs-by-state' {...stylex.props(styles.list)}>
      {renderCosts({
        dataPromise: STATE_COSTS,
        grouping: STATE_GROUPING,
        settings: { hasSingleRowSubtotals: false, measureHeadings: 'column' },
        title: 'Costs by workshop and state',
      })}
    </div>
  </>
);
