import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const PanelLeftCloseIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <rect height='18' rx='2' width='18' x='3' y='3' />
    <path d='M9 3v18' />
    <path d='m16 15-3-3 3-3' />
  </IconBase>
);
