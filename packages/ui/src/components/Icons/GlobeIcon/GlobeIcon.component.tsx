import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const GlobeIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <circle cx='12' cy='12' r='10' />
    <ellipse cx='12' cy='12' rx='4' ry='10' />
    <path d='M2 12h20' />
  </IconBase>
);
