import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const LinkIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <rect
      height='7'
      rx='3.5'
      transform='rotate(-45 12 12)'
      width='12'
      x='1.5'
      y='8.5'
    />
    <rect
      height='7'
      rx='3.5'
      transform='rotate(-45 12 12)'
      width='12'
      x='10.5'
      y='8.5'
    />
  </IconBase>
);
