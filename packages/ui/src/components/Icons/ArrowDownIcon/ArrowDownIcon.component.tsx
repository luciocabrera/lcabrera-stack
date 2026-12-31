import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const ArrowDownIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M12 5v14' />
    <path d='M19 12l-7 7-7-7' />
  </IconBase>
);
