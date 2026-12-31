import type { ComponentPropsWithRef, RefObject } from 'react';

import type { RestoredScroll } from '#ui/hooks/useRestorableVirtualization.hook';

export type TableBodyProps = ComponentPropsWithRef<'tbody'> & {
  readonly restoredScroll?: RestoredScroll;
  readonly tableContainerRef: RefObject<HTMLDivElement | null>;
};
