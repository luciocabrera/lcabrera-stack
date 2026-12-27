import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef } from 'react';

export type AvatarProps = Pick<
  ComponentPropsWithoutRef<'img'>,
  'sizes' | 'srcSet'
> & {
  /** `#rgb` or `#rrggbb`: the ground of the initials, whose text turns black or white to be read on it. Any other CSS colour only draws the ring. */
  readonly color?: string;
  readonly customStylex?: StyleXStyles;
  /** Hides it from assistive technology, for an avatar beside the written name. */
  readonly isDecorative?: boolean;
  /** Gives the initials and, unless decorative, the accessible name. */
  readonly name: string;
  /** Defaults to `md`. */
  readonly size?: AvatarSize;
  /** Left out, or when it fails to load, the initials are shown. */
  readonly src?: string;
};

export type AvatarSize = 'lg' | 'md' | 'sm' | 'xl';
