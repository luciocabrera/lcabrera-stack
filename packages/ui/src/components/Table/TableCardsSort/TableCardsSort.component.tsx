import type { ChangeEvent } from 'react';

import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { Select } from '#ui/components/Select';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  SORT_ASCENDING_COMMAND,
  SORT_DESCENDING_COMMAND,
} from '../commands/sorting/sortingCommands';
import { useSetColumnSorting } from '../contexts/TableConfig/columns/actions';
import { useGetPinnedColumnPartition } from '../contexts/TableConfig/columns/selectors';
import { useGetColumnsSorting } from '../contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import {
  useGetTableDensity,
  useGetTableLocale,
  useGetTableMeasureHeadings,
} from '../contexts/TableConfig/meta/selectors';
import { TABLE_DENSITY_SCALE } from '../Table.constants';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { hasColumnHeadings } from '../utils/hasColumnHeadings.util';
import { withMeasureName } from '../utils/withMeasureName.util';
import { styles } from './TableCardsSort.stylex';
import { toCardsSortOptions } from './utils/toCardsSortOptions.util';

export const TableCardsSort = () => {
  const translations = useTranslations();
  const { commands, common, table } = translations;
  const locale = useGetTableLocale();
  const measureHeadings = useGetTableMeasureHeadings();
  const { paddingInline } = TABLE_DENSITY_SCALE[useGetTableDensity()];
  const { centerCols, leftPinnedCols, rightPinnedCols } =
    useGetPinnedColumnPartition();
  const [sort] = useGetColumnsSorting();
  const setSorting = useSetColumnSorting<Record<string, unknown>>();
  const columns = [...leftPinnedCols, ...centerCols, ...rightPinnedCols];
  const hasColumnHeading = hasColumnHeadings({ columns, measureHeadings });
  const options = toCardsSortOptions({
    columns: columns.map((column) =>
      withMeasureName({ column, hasColumnHeading, locale, translations }),
    ),
    noneLabel: common.none,
  });

  if (options.length === 1) return;

  const isDescending = sort?.direction === 'desc';
  const { icon: DirectionIcon } = isDescending
    ? SORT_DESCENDING_COMMAND
    : SORT_ASCENDING_COMMAND;
  const directionText = isDescending
    ? commands.sortDescending
    : commands.sortAscending;

  const handleColumnChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    if (target.value === '') {
      setSorting({});

      return;
    }

    setSorting({
      columnKey: target.value,
      direction: 'asc',
      sortMode: 'single',
    });
  };

  const handleDirectionClick = () => {
    if (sort === undefined) return;

    setSorting({
      columnKey: sort.columnKey,
      direction: isDescending ? 'asc' : 'desc',
    });
  };

  return (
    <TableOwnControls>
      <div
        data-testid='table-cards-sort'
        {...stylex.props(styles.sort, styles.inset(spacing[paddingInline]))}
      >
        <div {...stylex.props(styles.column)}>
          <Select
            label={table.sortBy}
            onChange={handleColumnChange}
            options={options}
            value={sort?.columnKey ?? ''}
          />
        </div>
        <Button
          aria-label={table.sortDirection(directionText)}
          customStylex={styles.direction}
          icon={<DirectionIcon size={16} />}
          isDisabled={sort === undefined}
          onClick={handleDirectionClick}
          orientation='horizontal'
        >
          {directionText}
        </Button>
      </div>
    </TableOwnControls>
  );
};
