import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const CalendarIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <rect height='16' rx='2' width='18' x='3' y='5' />
    <path d='M8 3v4' />
    <path d='M16 3v4' />
    <path d='M3 10h18' />
  </IconBase>
);
