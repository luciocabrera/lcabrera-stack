import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const PriceTagIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M3 7a2 2 0 0 1 2-2h10l6 7-6 7H5a2 2 0 0 1-2-2z' />
    <circle cx='15.5' cy='12' r='1.5' />
  </IconBase>
);
