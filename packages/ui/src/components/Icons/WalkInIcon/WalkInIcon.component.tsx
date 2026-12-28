import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const WalkInIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <circle cx='14' cy='4' r='2' />
    <path d='M13 9l-3 6 4 2.5V22' />
    <path d='M10 15l-3 7' />
    <path d='M7 13l1.5-3.5L13 9l2.5 3 3 1' />
  </IconBase>
);
