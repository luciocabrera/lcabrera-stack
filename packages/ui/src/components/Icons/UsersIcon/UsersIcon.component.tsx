import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const UsersIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2' />
    <circle cx='9' cy='7' r='4' />
    <path d='M16 3a4 4 0 0 1 0 8' />
    <path d='M18 15a3 3 0 0 1 3 3v3' />
  </IconBase>
);
