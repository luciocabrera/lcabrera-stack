import { Table } from '@lcabrera/ui/components/Table';
import { useState } from 'react';

import { STOCK, STOCK_COLUMNS } from '../StockTable/StockTable.constants';

const INCLUDE_SOLD_OUT = 'Include sold-out items';
const IN_STOCK = STOCK.filter(({ count }) => count !== 0);

export const SearchTable = () => {
  const [hasSoldOut, setHasSoldOut] = useState(false);

  const includeSoldOut = {
    id: INCLUDE_SOLD_OUT,
    label: INCLUDE_SOLD_OUT,
    onSelect: () => {
      setHasSoldOut(true);
    },
  };

  return (
    <Table
      columns={STOCK_COLUMNS}
      compactLayout='cards'
      emptySearch={
        hasSoldOut
          ? undefined
          : {
              actions: [includeSoldOut],
              message: 'This list shows the items in stock.',
            }
      }
      layout='static'
      quickFilters={[{ columnKey: 'name', placeholder: 'Lamp, vase' }]}
      response={hasSoldOut ? STOCK : IN_STOCK}
      title='Items to search'
    />
  );
};
