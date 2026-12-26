import type { DesignSystemSize } from '#ui/types/design-system.types';

export type NavbarGroupHeadingProps = {
  readonly id: string;
  readonly isCollapsible: boolean;
  readonly isCurrent: boolean;
  readonly isOpen: boolean;
  readonly label: string;
  readonly listId: string;
  readonly onToggle: () => void;
  readonly size: DesignSystemSize;
};
