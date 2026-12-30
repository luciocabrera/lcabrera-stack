import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { Table } from '@lcabrera/ui/components/Table';
import { useState } from 'react';

import type { StockItem } from '../StockTable/StockTable.types';

import { STOCK, STOCK_COLUMNS } from '../StockTable/StockTable.constants';

const INCLUDE_SOLD_OUT = 'Include sold-out items';
const SEARCH_COLUMNS: readonly TableColumn<StockItem>[] = [
  ...STOCK_COLUMNS.map((column) =>
    column.key === 'status'
      ? {
          ...column,
          filterOptionsDescriptor: {
            kind: 'static' as const,
            values: ['In stock', 'Sold out'],
          },
        }
      : column,
  ),
  { dataType: 'date', key: 'countedOn', label: 'Counted' },
];
const QUICK_FILTERS = [
  { columnKey: 'name', placeholder: 'Lamp, vase' },
  { columnKey: 'status' },
  { columnKey: 'countedOn' },
  { columnKey: 'isFragile' },
] as const;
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
      columns={SEARCH_COLUMNS}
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
      quickFilters={QUICK_FILTERS}
      response={hasSoldOut ? STOCK : IN_STOCK}
      title='Items to search'
    />
  );
};
