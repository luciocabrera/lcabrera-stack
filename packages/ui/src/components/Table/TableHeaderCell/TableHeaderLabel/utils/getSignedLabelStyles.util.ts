import type {
  TableColumn,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';

import { tableHeaderCellStyles } from '../../TableHeaderCell.stylex';
import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';

type GetSignedLabelStylesArgs<TData> = {
  readonly column: Pick<TableColumn<TData>, 'align' | 'shouldFitLabel'>;
  readonly layout: TableLayoutMode;
};

const FRAME_ALIGN_STYLES = {
  center: tableHeaderCellStyles.alignCenter,
  end: tableHeaderCellStyles.alignEnd,
  start: tableHeaderCellStyles.alignStart,
} as const;

export const getSignedLabelStyles = <TData>({
  column: { align = 'start', shouldFitLabel = false },
  layout,
}: GetSignedLabelStylesArgs<TData>) => [
  tableHeaderLabelStyles.frame,
  FRAME_ALIGN_STYLES[align],
  ...(!shouldFitLabel && layout === 'static'
    ? [tableHeaderCellStyles.staticLabel]
    : []),
];
