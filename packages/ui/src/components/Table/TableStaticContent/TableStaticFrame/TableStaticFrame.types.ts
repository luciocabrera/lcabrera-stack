import type { ReactNode, RefObject } from 'react';

export type TableStaticFrameProps = {
  readonly children: ReactNode;
  readonly hasCards: boolean;
  readonly shouldFillHeight: boolean;
  readonly wrapperRef: RefObject<HTMLDivElement | null>;
};
