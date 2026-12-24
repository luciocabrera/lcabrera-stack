import type { IconProps } from '../Icons.types';

import { IconBase } from '../IconBase';

export const ReceiptIcon = ({ size = 24, ...props }: IconProps) => (
  <IconBase size={size} {...props}>
    <path d='M7 2h10a2 2 0 0 1 2 2v17l-3.5-2-3.5 2-3.5-2L5 21V4a2 2 0 0 1 2-2z' />
    <path d='M9 7h6' />
    <path d='M9 11h6' />
    <path d='M9 15h4' />
  </IconBase>
);
