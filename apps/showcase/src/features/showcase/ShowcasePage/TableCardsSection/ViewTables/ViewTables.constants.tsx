import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { TextInput } from '@lcabrera/ui/components/TextInput';

import type { Repair } from './ViewTables.types';

export const REPAIRS: readonly Repair[] = [
  {
    bench: 'Wood',
    customer: 'Robin de Vries',
    item: 'Oak chair',
    note: '',
    price: 85,
    promisedOn: '2027-01-11',
  },
  {
    bench: 'Metal',
    customer: 'Sam Okafor',
    item: 'Garden gate',
    note: '',
    price: 140.5,
    promisedOn: '2027-01-14',
  },
  {
    bench: 'Textile',
    customer: 'Alex Moreau',
    item: 'Sailcloth',
    note: '',
    price: 62,
    promisedOn: '2027-01-18',
  },
];

export const BY_PROMISED_DAY = [
  { columnKey: 'promisedOn', direction: 'asc' },
] as const;

export const REPAIR_COLUMNS: readonly TableColumn<Repair>[] = [
  { compact: 'title', isPrimaryKey: true, key: 'item', label: 'Item' },
  { key: 'customer', label: 'Customer' },
  { key: 'bench', label: 'Bench' },
  { dataType: 'date', key: 'promisedOn', label: 'Promised on' },
  { dataType: 'currency', key: 'price', label: 'Price' },
];

export const CHECKLIST_COLUMNS: readonly TableColumn<Repair>[] = [
  ...REPAIR_COLUMNS,
  {
    key: 'note',
    label: 'Note',
    minWidth: 160,
    render: ({ item, note }) => (
      <TextInput aria-label={`Note for ${item}`} defaultValue={note} />
    ),
  },
];
