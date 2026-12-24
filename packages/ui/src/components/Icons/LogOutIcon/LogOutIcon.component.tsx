import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const LogOutIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5' />
    <path d='M21 12H9' />
    <path d='m16 7 5 5-5 5' />
  </IconBase>
);
