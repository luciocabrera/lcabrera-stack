import type { ReactNode } from 'react';

export type AppBackgroundProps = {
  readonly children?: ReactNode;
  /** As tall as the screen by default, and it cuts off what does not fit. `false` takes the height of the parent. */
  readonly shouldFillViewport?: boolean;
};
