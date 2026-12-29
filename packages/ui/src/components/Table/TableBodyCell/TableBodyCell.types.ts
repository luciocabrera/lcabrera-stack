import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type {
  PinnedColumnInfo,
  TableColumn,
  TableColumnAlign,
} from '#ui/components/Table/Table.types';
import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';
import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

export type TableBodyCellLayout = {
  readonly align?: TableColumnAlign;
  readonly card?: TableCard;
  readonly hasSignRoom?: boolean;
  readonly isFill?: boolean;
  readonly isNumeric?: boolean;
  readonly place?: TableCellPlace;
  readonly staticWidths?: TableStaticColumnWidths;
  readonly topRowHeight?: number;
};

export type TableBodyCellProps<TData extends Record<string, unknown>> = Omit<
  ComponentPropsWithoutRef<'td'>,
  'align' | 'width'
> &
  Pick<TableColumn<TData>, 'dataType' | 'format' | 'label' | 'minWidth'> & {
    readonly cellLayout?: TableBodyCellLayout;
    readonly children?: ReactNode;
    readonly columnKey: string;
    readonly customStylex?: StyleXStyles;
    readonly isLoadingState?: boolean;
    readonly locale?: string;
    readonly pinInfo?: PinnedColumnInfo;
    readonly rowIndex: number;
    readonly rowKey: string;
    readonly value?: unknown;
    readonly width?: number;
  };
