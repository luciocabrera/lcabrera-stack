import type { ComponentProps } from 'react';

export type AppDottedProps = Pick<
  ComponentProps<'div'>,
  'children' | 'onScroll' | 'ref'
> & {
  readonly hasScrollRoom?: boolean;
};
