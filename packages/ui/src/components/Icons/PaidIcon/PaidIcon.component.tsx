import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const PaidIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M22 10V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7' />
    <circle cx='12' cy='11' r='2.5' />
    <path d='M6 11h.01' />
    <path d='m14.5 17.5 2.5 2.5 5-5' />
  </IconBase>
);
