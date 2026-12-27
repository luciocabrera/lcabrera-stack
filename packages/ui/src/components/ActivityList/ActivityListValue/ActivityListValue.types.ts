import type { ReactNode } from 'react';

export type ActivityListValueProps = {
  readonly isReplaced?: boolean;
  readonly label?: string;
  readonly value: ReactNode;
};
