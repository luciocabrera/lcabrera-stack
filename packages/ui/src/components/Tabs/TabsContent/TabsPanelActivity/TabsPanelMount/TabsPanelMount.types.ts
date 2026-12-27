import type { ReactNode } from 'react';

export type TabsPanelMountProps = {
  readonly children: ReactNode;
  readonly onMount: () => void;
};
