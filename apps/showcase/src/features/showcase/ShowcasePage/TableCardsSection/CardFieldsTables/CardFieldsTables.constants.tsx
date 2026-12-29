import type {
  TableCardField,
  TableColumn,
} from '@lcabrera/ui/components/Table/Table.types';

import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import { createEmptyColumnsState } from '@lcabrera/ui/components/Table/utils/createEmptyColumnsState.util';

import type { Visit } from './CardFieldsTables.types';

import { readVisits } from './readVisits.util';

export const VISIT_PAGE_SIZE = 10;

export const VISIT_COLUMNS: readonly TableColumn<Visit>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { dataType: 'date', key: 'day', label: 'Day' },
  { compact: 'hidden', key: 'start', label: 'Start', shouldFitLabel: true },
  { compact: 'hidden', key: 'end', label: 'End', shouldFitLabel: true },
  { key: 'customer', label: 'Customer' },
  { compact: 'hidden', key: 'phone', label: 'Phone', shouldFitLabel: true },
  { key: 'work', label: 'Work' },
  {
    key: 'status',
    label: 'Status',
    render: ({ status }) => (
      <StatusBadge
        label={status}
        tone={status === 'Done' ? 'success' : 'info'}
      />
    ),
  },
  { dataType: 'currency', key: 'price', label: 'Price', shouldFitLabel: true },
  { isSortable: false, key: 'notes', label: 'Notes', maxWidth: 120 },
  {
    key: 'actions',
    label: 'Actions',
    rowActions: ({ id }) => [
      { id: 'open', label: 'Open', to: `?visit=${String(id)}` },
    ],
  },
];

export const VISIT_CARD_FIELDS: readonly TableCardField<Visit>[] = [
  { columnKey: 'customer', place: 'title' },
  { columnKey: 'status', place: 'title' },
  { columnKey: 'work' },
  { columnKey: 'day' },
  {
    id: 'time',
    label: 'Time',
    render: ({ end, start }) => `${start} to ${end}`,
  },
  {
    id: 'call',
    label: 'Call',
    render: ({ phone }) =>
      phone === '' ? undefined : <a href={`tel:${phone}`}>{phone}</a>,
  },
  { columnKey: 'price', label: 'To pay' },
  { columnKey: 'notes', place: 'full' },
];

export const VISIT_COLUMNS_STATE = createEmptyColumnsState<Visit>({
  columns: VISIT_COLUMNS,
});

export const FIRST_VISITS = Promise.resolve(
  readVisits({ limit: VISIT_PAGE_SIZE, skip: 0 }),
);
