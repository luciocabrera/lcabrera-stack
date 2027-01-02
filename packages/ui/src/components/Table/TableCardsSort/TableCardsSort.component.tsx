import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { Button } from '#ui/components/Button';
import { PlusIcon } from '#ui/components/Icons';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { RemoveLineArgs } from './TableCardsSort.types';

import { useSetColumnSorting } from '../contexts/TableConfig/columns/actions';
import {
  useGetColumns,
  useGetPinnedColumnPartition,
} from '../contexts/TableConfig/columns/selectors';
import { useGetColumnsSorting } from '../contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import {
  useGetTableDensity,
  useGetTableLocale,
  useGetTableMeasureHeadings,
} from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { useReaderSort } from '../hooks/useReaderSort.hook';
import { TABLE_DENSITY_SCALE } from '../Table.constants';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { hasColumnHeadings } from '../utils/hasColumnHeadings.util';
import { withMeasureName } from '../utils/withMeasureName.util';
import { styles } from './TableCardsSort.stylex';
import { TableCardsSortLine } from './TableCardsSortLine/TableCardsSortLine.component';
import { useFocusSortLine } from './useFocusSortLine.hook';
import { toCardsSortLines } from './utils/toCardsSortLines.util';
import { toCardsSortOptions } from './utils/toCardsSortOptions.util';

export const TableCardsSort = () => {
  const translations = useTranslations();
  const { common, table } = translations;
  const locale = useGetTableLocale();
  const measureHeadings = useGetTableMeasureHeadings();
  const { paddingInline } = TABLE_DENSITY_SCALE[useGetTableDensity()];
  const { sortMode } = use(TablePresentationContext);
  const { centerCols, leftPinnedCols, rightPinnedCols } =
    useGetPinnedColumnPartition();
  const allColumns = useGetColumns();
  const sorting = useGetColumnsSorting();
  const setSorting = useSetColumnSorting<Record<string, unknown>>();
  const { isStartingSort, restore, restoreText, returnsToStart } =
    useReaderSort();
  const ref = useRef<HTMLDivElement>(null);
  const focusAfterChange = useFocusSortLine({ count: sorting.length, ref });

  const columns = [...leftPinnedCols, ...centerCols, ...rightPinnedCols];
  const shownKeys = new Set(columns.map(({ key }) => key));
  const hasColumnHeading = hasColumnHeadings({ columns, measureHeadings });
  const options = toCardsSortOptions({
    columns: columns.map((column) =>
      withMeasureName({ column, hasColumnHeading, locale, translations }),
    ),
    hiddenColumns: allColumns.filter(({ key }) => !shownKeys.has(key)),
    noneLabel: common.none,
    sorting,
  });

  if (options.length === 1) return;

  const { lines, nextColumnKey } = toCardsSortLines({
    options,
    sorting,
    sortMode,
  });

  const isRestoring = returnsToStart || lines.length === 1;

  const handleAdd = () => {
    if (nextColumnKey === undefined) return;

    focusAfterChange('last');
    setSorting({
      columnKey: nextColumnKey,
      direction: 'asc',
      isSilent: true,
      shouldKeepDefaultSorting: true,
    });
  };

  const removeLine = ({ columnKey, place }: RemoveLineArgs) => {
    if (place !== 1) focusAfterChange('add');

    setSorting({ columnKey, direction: undefined, isSilent: true });
  };

  const clearFirstLine = (columnKey: string) => {
    if (isRestoring) restore();
    else removeLine({ columnKey, place: 1 });

    ref.current?.querySelector('select')?.focus();
  };

  return (
    <TableOwnControls>
      <div
        data-testid='table-cards-sort'
        ref={ref}
        {...stylex.props(styles.sort, styles.inset(spacing[paddingInline]))}
      >
        {lines.map(({ place, ...line }) => (
          <TableCardsSortLine
            {...line}
            canClear={place !== 1 || !isStartingSort}
            isFirst={place === 1}
            key={place}
            onClear={() => {
              if (place === 1) clearFirstLine(line.columnKey);
              else removeLine({ columnKey: line.columnKey, place });
            }}
            onPickNone={() => {
              removeLine({ columnKey: line.columnKey, place });
            }}
            restoreText={place === 1 && isRestoring ? restoreText : ''}
            returnsToStart={place === 1 && returnsToStart}
          />
        ))}
        {nextColumnKey !== undefined && (
          <Button
            customStylex={styles.add}
            data-sort-add
            icon={<PlusIcon size={16} />}
            onClick={handleAdd}
            orientation='horizontal'
            variant='ghost'
          >
            {table.addSort}
          </Button>
        )}
      </div>
    </TableOwnControls>
  );
};
