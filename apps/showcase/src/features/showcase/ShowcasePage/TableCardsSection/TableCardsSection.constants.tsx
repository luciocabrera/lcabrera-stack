import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { Button } from '@lcabrera/ui/components/Button';
import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import { Link } from 'react-router';

import type { Delivery } from './TableCardsSection.types';

export const DENSITY_OPTIONS = [
  'dense',
  'compact',
  'comfortable',
  'spacious',
] as const;

export const DELIVERIES: readonly Delivery[] = [
  {
    customer: 'Robin de Vries',
    id: 'D-104',
    isExpress: true,
    notes: 'Ring twice. Leave it with the neighbours when nobody answers.',
    parcel: 'Parcel 104',
    placedOn: '2027-01-04',
    route: 'North',
    status: 'On its way',
    total: 48.5,
  },
  {
    customer: 'Sam Okafor',
    id: 'D-101',
    isExpress: false,
    notes: 'long'.repeat(20),
    parcel: 'Parcel 101, with a name that does not fit on one line of a card',
    placedOn: '2027-01-01',
    route: 'South',
    status: 'Delivered',
    total: 12,
  },
  {
    customer: 'Alex Moreau',
    id: 'D-107',
    isExpress: false,
    notes: '',
    parcel: 'Parcel 107',
    placedOn: '2027-01-07',
    route: 'East',
    status: 'Waiting',
    total: 230.25,
  },
];

export const DELIVERY_COLUMNS: readonly TableColumn<Delivery>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  {
    compact: 'title',
    key: 'parcel',
    label: 'Parcel',
    render: ({ parcel }) => <Link to='/swatches'>{parcel}</Link>,
    width: 'fill',
  },
  {
    compact: 'title',
    key: 'status',
    label: 'Status',
    render: ({ status }) => (
      <StatusBadge
        label={status}
        tone={status === 'Delivered' ? 'success' : 'info'}
      />
    ),
  },
  { key: 'customer', label: 'Customer' },
  { dataType: 'date', key: 'placedOn', label: 'Placed on' },
  { dataType: 'boolean', key: 'isExpress', label: 'Express' },
  {
    cell: { kind: 'badge', params: { fallbackTone: 'info', rules: [] } },
    key: 'route',
    label: 'Route',
  },
  {
    dataType: 'currency',
    key: 'total',
    label: 'Total',
  },
  { isSortable: false, key: 'notes', label: 'Notes', maxWidth: 200 },
  {
    key: 'actions',
    label: 'Actions',
    minWidth: 88,
    render: ({ parcel }) => (
      <Button aria-label={`Open ${parcel}`} size='sm' variant='outline'>
        Open
      </Button>
    ),
  },
];
