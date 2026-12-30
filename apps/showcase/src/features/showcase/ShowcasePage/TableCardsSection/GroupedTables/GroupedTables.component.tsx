import { TableLayout } from '@lcabrera/ui/components/Table/TableLayout';
import * as stylex from '@stylexjs/stylex';

import type { RenderCostsArgs, WorkshopCost } from './GroupedTables.types';

import {
  COST_COLUMNS_STATE,
  COST_GROUPING,
  COST_RENDERERS,
  COSTS,
  TOTALS_GROUPING,
} from './GroupedTables.constants';
import { styles } from './GroupedTables.stylex';

const renderCosts = ({ hasOneHeading = false, title }: RenderCostsArgs) => (
  <TableLayout<WorkshopCost, readonly WorkshopCost[]>
    cellRenderers={COST_RENDERERS}
    columnsState={COST_COLUMNS_STATE}
    compactLayout='cards'
    dataPromise={COSTS}
    features={{ toolbar: true }}
    groupingState={hasOneHeading ? TOTALS_GROUPING : COST_GROUPING}
    layout='static'
    metaState={{
      measureHeadings: hasOneHeading ? 'column' : 'function',
      title: { plural: title, singular: title },
    }}
  />
);

export const GroupedTables = () => (
  <>
    <div data-testid='costs-table' {...stylex.props(styles.list)}>
      {renderCosts({ title: 'Costs by workshop' })}
    </div>
    <div
      data-testid='costs-cards'
      {...stylex.props(styles.list, styles.narrow)}
    >
      {renderCosts({ title: 'Costs by workshop in a narrow box' })}
    </div>
    <div data-testid='costs-one-heading' {...stylex.props(styles.list)}>
      {renderCosts({
        hasOneHeading: true,
        title: 'Costs by workshop with one heading each',
      })}
    </div>
  </>
);
