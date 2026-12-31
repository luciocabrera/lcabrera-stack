import type { SelectOption } from '#ui/components/Select/Select.types';
import type { SortDirection } from '#ui/types/ui.types';

export type TableCardsSortLineProps = {
  readonly canClear: boolean;
  readonly columnKey: string;
  readonly direction?: SortDirection;
  readonly isFirst: boolean;
  readonly onClear: () => void;
  readonly onPickNone: () => void;
  readonly options: readonly SelectOption[];
  readonly restoreText: string;
  readonly returnsToStart: boolean;
};
