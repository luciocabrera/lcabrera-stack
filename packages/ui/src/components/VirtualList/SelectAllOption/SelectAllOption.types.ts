import type { SelectOptionProps } from '../SelectOption/SelectOption.types';

export type SelectAllOptionProps = Pick<
  SelectOptionProps,
  'id' | 'index' | 'isActive' | 'isLoading' | 'setSize'
> & {
  readonly isAllSelected: boolean;
  readonly onSelectAll: () => void;
};
