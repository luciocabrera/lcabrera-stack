import type {
  TableColumn,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';

import { tableHeaderCellStyles } from '../../TableHeaderCell.stylex';

type GetPlainLabelStylesArgs<TData> = {
  readonly column: Pick<TableColumn<TData>, 'align' | 'shouldFitLabel'>;
  readonly layout: TableLayoutMode;
};

const LABEL_ALIGN_STYLES = {
  center: tableHeaderCellStyles.contentAlignCenter,
  end: tableHeaderCellStyles.contentAlignEnd,
  start: undefined,
} as const;

export const getPlainLabelStyles = <TData>({
  column: { align = 'start', shouldFitLabel = false },
  layout,
}: GetPlainLabelStylesArgs<TData>) => [
  tableHeaderCellStyles.content,
  LABEL_ALIGN_STYLES[align],
  ...(!shouldFitLabel && layout === 'static'
    ? [tableHeaderCellStyles.staticLabel]
    : []),
];
