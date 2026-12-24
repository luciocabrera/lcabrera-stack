import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';
import { unsetIconStroke } from '../Icons.constants';

export const ListOrderedIcon = ({ size = 16, ...props }: IconProps) => (
  <IconBase size={size} viewBox='0 0 16 16' {...unsetIconStroke} {...props}>
    <path
      d='M6 3.5H14M6 8H14M6 12.5H14'
      stroke='currentColor'
      strokeLinecap='round'
      strokeWidth='1.5'
    />
    <g
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth='0.9'
    >
      <path d='M2.15 3 3.25 2.3V5.05M2.15 5.05H4' />
      <path d='M2.1 7.55C2.25 7.05 2.6 6.78 3.05 6.78 3.6 6.78 3.95 7.15 3.95 7.6 3.95 8.05 3.6 8.35 2.1 9.58H3.98' />
      <path d='M2.15 11.65C2.35 11.4 2.7 11.28 3.05 11.28 3.6 11.28 3.9 11.6 3.9 11.95 3.9 12.35 3.55 12.6 3 12.6 3.6 12.6 4 12.9 4 13.33 4 13.8 3.6 14.1 3 14.1 2.65 14.1 2.3 14 2.1 13.7' />
    </g>
  </IconBase>
);
