import type {
  DataKey,
  NormalizedColumnsState,
} from '#ui/components/Table/Table.types';

export type TableHeaderLabelProps<TData> = {
  readonly column: NormalizedColumnsState<TData>[DataKey<TData>];
};
