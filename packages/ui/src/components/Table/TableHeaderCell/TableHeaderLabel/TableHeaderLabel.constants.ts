import {
  SortAscIcon,
  SortDescIcon,
  SortNeutralIcon,
} from '#ui/components/Icons';

export const NARROW_SORT_SIGN_VIEW_BOXES = {
  asc: '2 3 8 5',
  desc: '2 4 8 5',
} as const;

export const SORT_SIGN_ICONS = {
  asc: SortAscIcon,
  desc: SortDescIcon,
  none: SortNeutralIcon,
} as const;
