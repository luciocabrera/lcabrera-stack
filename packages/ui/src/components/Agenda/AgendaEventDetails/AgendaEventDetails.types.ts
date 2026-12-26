import type { ReactNode } from 'react';

export type AgendaEventDetailsProps = {
  readonly anchor: HTMLElement;
  readonly children: ReactNode;
  readonly label: string;
  readonly onClose: () => void;
};
