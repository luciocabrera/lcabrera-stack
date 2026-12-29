import type { TableHeaderLabelProps } from '../TableHeaderLabel.types';

export type TableHeaderSignedLabelProps<TData> = Pick<
  TableHeaderLabelProps<TData>,
  'column'
> & {
  readonly hasSign: boolean;
  readonly isButton: boolean;
};
