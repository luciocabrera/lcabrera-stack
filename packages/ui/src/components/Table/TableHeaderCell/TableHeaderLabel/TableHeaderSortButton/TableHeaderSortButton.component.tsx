import * as stylex from '@stylexjs/stylex';

import { useSetColumnSorting } from '#ui/components/Table/contexts/TableConfig/columns/actions';

import type { TableHeaderSortButtonProps } from './TableHeaderSortButton.types';

import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';

export const TableHeaderSortButton = <TData,>({
  children,
  columnKey,
  customStylex,
  sortDirection,
}: TableHeaderSortButtonProps<TData>) => {
  const setSorting = useSetColumnSorting<TData>();

  const handleClick = () => {
    setSorting({
      columnKey,
      direction: sortDirection === 'asc' ? 'desc' : 'asc',
      isSilent: true,
      sortMode: 'single',
    });
  };

  return (
    <button
      onClick={handleClick}
      type='button'
      {...stylex.props(tableHeaderLabelStyles.button, customStylex)}
    >
      {children}
    </button>
  );
};
