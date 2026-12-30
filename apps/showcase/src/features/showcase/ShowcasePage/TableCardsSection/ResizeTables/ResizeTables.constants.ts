import type { TableColumn } from '@lcabrera/ui/components/Table';

import type { Borrower } from './ResizeTables.types';

export const BORROWERS: readonly Borrower[] = [
  {
    email: 'robin@example.com',
    joined: '2026-03-14',
    loans: 4,
    name: 'Robin de Vries',
  },
  {
    email: 'sam@example.com',
    joined: '2026-05-02',
    loans: 12,
    name: 'Sam Okafor',
  },
  {
    email: 'noa@example.com',
    joined: '2026-11-21',
    loans: 1,
    name: 'Noa Lindqvist',
  },
];

export const SHARED_COLUMNS: readonly TableColumn<Borrower>[] = [
  { key: 'name', label: 'Name', minWidth: 132 },
  { key: 'email', label: 'Email', minWidth: 166 },
  { dataType: 'number', key: 'loans', label: 'Loans', minWidth: 90 },
  { key: 'joined', label: 'Joined', minWidth: 120 },
];

export const FILL_COLUMNS: readonly TableColumn<Borrower>[] =
  SHARED_COLUMNS.map((column) =>
    column.key === 'name'
      ? { ...column, isResizable: true, isStatic: true, width: 'fill' }
      : column,
  );
