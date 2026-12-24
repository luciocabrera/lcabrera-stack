import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const ArrowUpIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M12 19V5' />
    <path d='M5 12l7-7 7 7' />
  </IconBase>
);
