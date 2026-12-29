import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { useSetColumnSorting } from '#ui/components/Table/contexts/TableConfig/columns/actions';

import type { TableHeaderSortButtonProps } from './TableHeaderSortButton.types';

import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';

export const TableHeaderSortButton = <TData,>({
  children,
  columnKey,
  customStylex,
  description,
  sortDirection,
}: TableHeaderSortButtonProps<TData>) => {
  const descriptionId = useId();
  const setSorting = useSetColumnSorting<TData>();

  const handleClick = () => {
    setSorting({
      columnKey,
      direction: sortDirection === 'asc' ? 'desc' : 'asc',
      isSilent: true,
    });
  };

  return (
    <>
      <button
        aria-describedby={description === undefined ? undefined : descriptionId}
        onClick={handleClick}
        type='button'
        {...stylex.props(tableHeaderLabelStyles.button, customStylex)}
      >
        {children}
      </button>
      {description !== undefined && (
        <span hidden id={descriptionId}>
          {description}
        </span>
      )}
    </>
  );
};
