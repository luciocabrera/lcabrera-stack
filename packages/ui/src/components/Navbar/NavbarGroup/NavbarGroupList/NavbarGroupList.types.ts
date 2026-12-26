import type { NavbarGroupProps } from '../NavbarGroup.types';

export type NavbarGroupListProps = Pick<
  NavbarGroupProps,
  'isCompact' | 'orientation' | 'size'
> & {
  readonly 'aria-label'?: string;
  readonly 'aria-labelledby'?: string;
  readonly id?: string;
  readonly isFolded?: boolean;
  readonly items: NavbarGroupProps['group']['items'];
};
