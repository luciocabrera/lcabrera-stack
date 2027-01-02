import type { ChangeEvent } from 'react';

import { Select } from '@lcabrera/ui/components/Select';
import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { ShowcaseSection } from '../ShowcaseSection';
import { CardFieldsTables } from './CardFieldsTables';
import { GroupedTables } from './GroupedTables';
import { PagedTables } from './PagedTables';
import { ResizeTables } from './ResizeTables';
import { RowActionsTables } from './RowActionsTables';
import { SearchTable } from './SearchTable';
import { StockTable } from './StockTable';
import {
  DELIVERIES,
  DELIVERY_COLUMNS,
  DENSITY_OPTIONS,
} from './TableCardsSection.constants';
import { styles } from './TableCardsSection.stylex';
import { ViewTables } from './ViewTables';

export const TableCardsSection = () => {
  const [density, setDensity] =
    useState<(typeof DENSITY_OPTIONS)[number]>('compact');

  const handleDensityChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    const picked = DENSITY_OPTIONS.find((option) => option === target.value);

    if (picked !== undefined) setDensity(picked);
  };

  const renderDeliveries = (title: string) => (
    <Table
      columns={DELIVERY_COLUMNS}
      compactLayout='cards'
      density={density}
      features={{ columnMenu: true }}
      footer='Totals include tax'
      layout='static'
      response={DELIVERIES}
      title={title}
    />
  );

  return (
    <ShowcaseSection title='Table as cards'>
      <div {...stylex.props(styles.outer)}>
        <div {...stylex.props(styles.select)}>
          <Select
            label='Card density'
            onChange={handleDensityChange}
            options={DENSITY_OPTIONS.map((option) => ({
              label: option,
              value: option,
            }))}
            value={density}
          />
        </div>
        {renderDeliveries('Deliveries')}
        <div {...stylex.props(styles.narrow)}>
          {renderDeliveries('Deliveries in a narrow box')}
        </div>
        <StockTable />
        <SearchTable />
        <ViewTables />
        <ResizeTables />
        <RowActionsTables />
        <CardFieldsTables />
        <PagedTables />
        <GroupedTables />
      </div>
    </ShowcaseSection>
  );
};
