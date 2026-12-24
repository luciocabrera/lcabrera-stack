import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const LifeBuoyIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <circle cx='12' cy='12' r='10' />
    <circle cx='12' cy='12' r='4.5' />
    <path d='M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4' />
  </IconBase>
);
