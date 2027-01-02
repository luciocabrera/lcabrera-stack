import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { Table } from '@lcabrera/ui/components/Table';
import { useState } from 'react';

import type { StockItem } from '../StockTable/StockTable.types';

import { STOCK, STOCK_COLUMNS } from '../StockTable/StockTable.constants';

const INCLUDE_SOLD_OUT = 'Include sold-out items';
const SEARCH_SETTINGS: Readonly<
  Partial<Record<string, Partial<TableColumn<StockItem>>>>
> = {
  shelf: { dataType: 'string' },
  status: {
    filterOptionsDescriptor: {
      kind: 'static',
      values: ['In stock', 'Sold out'],
    },
  },
  supplier: { dataType: 'string' },
};
const SEARCH_COLUMNS: readonly TableColumn<StockItem>[] = [
  ...STOCK_COLUMNS.map((column) => ({
    ...column,
    ...SEARCH_SETTINGS[column.key],
  })),
  { dataType: 'date', key: 'countedOn', label: 'Counted' },
];
const QUICK_FILTERS = [
  { columnKey: 'name', placeholder: 'Lamp, vase' },
  { columnKey: 'status' },
  { columnKey: 'countedOn' },
  { columnKey: 'isFragile' },
] as const;
const FEATURES = { columnMenu: true, settings: true } as const;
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
      features={FEATURES}
      layout='static'
      quickFilters={QUICK_FILTERS}
      response={hasSoldOut ? STOCK : IN_STOCK}
      title='Items to search'
      viewSwitchKey='search-items'
    />
  );
};
