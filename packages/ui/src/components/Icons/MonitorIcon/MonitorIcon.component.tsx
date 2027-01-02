import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const MonitorIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <rect height='14' rx='2' width='20' x='2' y='3' />
    <path d='M8 21h8' />
    <path d='M12 17v4' />
  </IconBase>
);
