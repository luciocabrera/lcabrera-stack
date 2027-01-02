import type { ThemeIconProps } from './ThemeIcon.types';

export const ThemeIcon = ({ path }: ThemeIconProps) => (
  <svg
    aria-hidden
    fill='none'
    height='20'
    stroke='currentColor'
    strokeLinecap='round'
    strokeLinejoin='round'
    strokeWidth='2'
    viewBox='0 0 24 24'
    width='20'
  >
    <path d={path} />
  </svg>
);
