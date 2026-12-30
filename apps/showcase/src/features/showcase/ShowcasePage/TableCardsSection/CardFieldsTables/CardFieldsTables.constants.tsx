import type {
  TableCardField,
  TableColumn,
} from '@lcabrera/ui/components/Table/Table.types';

import { NavLink } from '@lcabrera/ui/components/NavLink';
import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import { createEmptyColumnsState } from '@lcabrera/ui/components/Table/utils/createEmptyColumnsState.util';

import type { Visit } from './CardFieldsTables.types';

import { styles } from './CardFieldsTables.stylex';
import { readVisits } from './readVisits.util';

export const VISIT_PAGE_SIZE = 10;

export const VISIT_COLUMNS: readonly TableColumn<Visit>[] = [
  {
    compact: 'hidden',
    isPrimaryKey: true,
    isSortable: false,
    key: 'id',
    label: 'Id',
  },
  { key: 'customer', label: 'Customer' },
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
  { key: 'work', label: 'Work' },
  { dataType: 'date', key: 'day', label: 'Day' },
  { compact: 'hidden', key: 'start', label: 'Start', shouldFitLabel: true },
  { compact: 'hidden', key: 'end', label: 'End', shouldFitLabel: true },
  { compact: 'hidden', key: 'phone', label: 'Phone', shouldFitLabel: true },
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
    render: ({ customer, phone }) =>
      phone === '' ? undefined : (
        <NavLink
          aria-label={`Call ${customer}, ${phone}`}
          customStylex={styles.call}
          size='sm'
          to={`tel:${phone}`}
          variant='outline'
        >
          {phone}
        </NavLink>
      ),
  },
  { columnKey: 'price', label: 'Price to pay' },
  { columnKey: 'notes', place: 'full' },
];

export const VISIT_COLUMNS_STATE = createEmptyColumnsState<Visit>({
  columns: VISIT_COLUMNS,
});

export const FIRST_VISITS = Promise.resolve(
  readVisits({ limit: VISIT_PAGE_SIZE, skip: 0 }),
);
