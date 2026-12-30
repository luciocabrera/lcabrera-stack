import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const RestoreIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M4 5v5h5' />
    <path d='M4.6 10A8 8 0 1 1 4 14' />
  </IconBase>
);
