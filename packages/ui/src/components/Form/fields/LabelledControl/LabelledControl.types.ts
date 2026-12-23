import type { ReactNode } from 'react';

export type LabelledControlProps = {
  readonly children: ReactNode;
  readonly controlId: string;
  readonly label?: string;
};
