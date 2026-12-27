import type { ChangeEvent } from 'react';

import { Select } from '@lcabrera/ui/components/Select';
import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { STOCK, STOCK_COLUMNS, WIDTH_OPTIONS } from './StockTable.constants';
import { styles } from './StockTable.stylex';

export const StockTable = () => {
  const [compactBelow, setCompactBelow] =
    useState<(typeof WIDTH_OPTIONS)[number]>('40rem');

  const handleWidthChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    const picked = WIDTH_OPTIONS.find((width) => width === target.value);

    if (picked !== undefined) setCompactBelow(picked);
  };

  return (
    <div {...stylex.props(styles.box)}>
      <div {...stylex.props(styles.select)}>
        <Select
          label='Cards below'
          onChange={handleWidthChange}
          options={WIDTH_OPTIONS.map((width) => ({
            label: width,
            value: width,
          }))}
          value={compactBelow}
        />
      </div>
      <Table
        columns={STOCK_COLUMNS}
        compactBelow={compactBelow}
        compactLayout='cards'
        layout='static'
        response={STOCK}
        title='Stock'
      />
    </div>
  );
};
