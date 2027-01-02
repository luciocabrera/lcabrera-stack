import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const MoonIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' />
  </IconBase>
);
