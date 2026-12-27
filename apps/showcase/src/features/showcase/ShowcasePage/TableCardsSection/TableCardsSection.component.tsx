import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';

import { ShowcaseSection } from '../ShowcaseSection';
import { StockTable } from './StockTable';
import { DELIVERIES, DELIVERY_COLUMNS } from './TableCardsSection.constants';
import { styles } from './TableCardsSection.stylex';

const renderDeliveries = (title: string) => (
  <Table
    columns={DELIVERY_COLUMNS}
    compactLayout='cards'
    features={{ columnMenu: true }}
    footer='Totals include tax'
    layout='static'
    response={DELIVERIES}
    title={title}
  />
);

export const TableCardsSection = () => (
  <ShowcaseSection title='Table as cards'>
    <div {...stylex.props(styles.outer)}>
      {renderDeliveries('Deliveries')}
      <div {...stylex.props(styles.narrow)}>
        {renderDeliveries('Deliveries in a narrow box')}
      </div>
      <StockTable />
    </div>
  </ShowcaseSection>
);
