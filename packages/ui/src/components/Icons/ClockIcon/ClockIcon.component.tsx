import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const ClockIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <circle cx='12' cy='12' r='10' />
    <path d='M12 7v5l3.5 2' />
  </IconBase>
);
