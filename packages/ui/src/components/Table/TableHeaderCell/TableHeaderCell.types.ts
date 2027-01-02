import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef } from 'react';

import type { DataKey } from '#ui/components/Table/Table.types';

import type { ResizeHandlePlace } from './ResizeHandle/ResizeHandle.types';
import type { TableHeaderActionsMenuProps } from './TableHeaderActionsMenu/TableHeaderActionsMenu.types';

export type TableHeaderCellControlsProps<TData> =
  TableHeaderActionsMenuProps<TData> & {
    readonly handlePlace: ResizeHandlePlace;
    readonly isResizable: boolean;
    readonly minWidth: number;
  };

export type TableHeaderCellProps<TData> = ComponentPropsWithoutRef<'th'> & {
  readonly columnKey: DataKey<TData>;
  readonly customStylex?: StyleXStyles;
  readonly hasColumnHeading?: boolean;
  /** Keeps room at its end for the settings button in the corner, and its label whole. */
  readonly hasCornerRoom?: boolean;
  readonly hasSettings?: boolean;
  readonly isLastColumn?: boolean;
  readonly isLoadingState?: boolean;
};
