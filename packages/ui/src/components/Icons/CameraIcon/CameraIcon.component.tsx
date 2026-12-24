import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const CameraIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' />
    <circle cx='12' cy='13' r='3.5' />
  </IconBase>
);
