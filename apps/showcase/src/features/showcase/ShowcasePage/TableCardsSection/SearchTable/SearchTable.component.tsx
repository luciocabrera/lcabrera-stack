import { Table } from '@lcabrera/ui/components/Table';
import { useState } from 'react';

import { STOCK, STOCK_COLUMNS } from '../StockTable/StockTable.constants';

const IN_STOCK = STOCK.filter(({ count }) => count > 0);

export const SearchTable = () => {
  const [hasSoldOut, setHasSoldOut] = useState(false);

  const includeSoldOut = {
    id: 'sold-out',
    label: 'Include sold-out items',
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
