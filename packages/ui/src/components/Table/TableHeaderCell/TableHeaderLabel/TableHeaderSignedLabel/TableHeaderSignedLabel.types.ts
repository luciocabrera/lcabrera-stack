import type { TableHeaderLabelProps } from '../TableHeaderLabel.types';

export type TableHeaderSignedLabelProps<TData> =
  TableHeaderLabelProps<TData> & {
    readonly hasSign: boolean;
    readonly isButton: boolean;
  };
