import type { OptionAvatar } from '../VirtualList.types';

export type SelectOptionProps = {
  readonly avatar?: OptionAvatar;
  readonly hasCheckbox?: boolean;
  readonly id: string;
  readonly index: number;
  readonly isActive: boolean;
  readonly isLoading: boolean;
  readonly isSelected: boolean;
  readonly onToggle: () => void;
  readonly option: string;
  readonly setSize: number;
};
