import type { TableContentProps } from '../TableContent/TableContent.types';

export type TableStaticContentProps<
  TData extends Record<string, unknown>,
  TResponse,
> = TableContentProps<TData, TResponse> & {
  readonly shouldFillHeight?: boolean;
};
