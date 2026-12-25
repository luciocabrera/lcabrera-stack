import type { ReactNode } from 'react';

export type RouteErrorBoundaryProps = {
  readonly defaultMessage: string;
  readonly error: unknown;
  readonly icon?: ReactNode;
  /** Shown in place of the illustration when `error` is a 404 route response. `null` shows none. */
  readonly notFoundIllustration?: ReactNode;
  readonly title?: string;
};
