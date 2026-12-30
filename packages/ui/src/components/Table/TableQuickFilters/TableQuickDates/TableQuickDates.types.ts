import type { TableColumn } from '../../Table.types';

export type TableQuickDatesProps = {
  readonly column: TableColumn<Record<string, unknown>>;
  readonly onWrite: () => void;
};

export type TakeDateArgs = {
  readonly input: HTMLInputElement;
  readonly part: 'from' | 'to';
};
