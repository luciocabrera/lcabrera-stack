import type { ComponentPropsWithoutRef } from 'react';

export type SidePanelBodyProps = ComponentPropsWithoutRef<'div'> & {
  readonly hasScrollRoom?: boolean;
};
