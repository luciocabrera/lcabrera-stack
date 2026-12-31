import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { Button } from '@lcabrera/ui/components/Button';
import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import * as stylex from '@stylexjs/stylex';

import type { StockItem } from './StockTable.types';

import { styles } from './StockTable.stylex';

export const WIDTH_OPTIONS = ['40rem', '48rem', '56rem', '64rem'] as const;

const CHANGES = ['Order', 'Move', 'Retire'] as const;

export const STOCK: readonly StockItem[] = [
  {
    changes: CHANGES,
    count: 0,
    countedOn: '2026-10-05',
    hasPicture: false,
    isFragile: false,
    name: 'Lamp',
    shelf: 'Waiting for a shelf',
    status: 'Sold out',
    supplier: undefined,
  },
  {
    changes: CHANGES,
    count: 12,
    countedOn: '2026-11-16',
    hasPicture: true,
    isFragile: true,
    name: 'Vase',
    shelf: 'A 12',
    status: 'In stock',
    supplier: 'North Glass',
  },
  {
    changes: CHANGES,
    count: 3,
    countedOn: '2026-12-01',
    hasPicture: false,
    isFragile: false,
    name: 'Folding chair with a name that takes several lines of a card',
    shelf: 'B 4',
    status: 'In stock',
    supplier: '',
  },
];

export const STOCK_COLUMNS: readonly TableColumn<StockItem>[] = [
  {
    compact: 'title',
    key: 'name',
    label: 'Item',
    render: ({ hasPicture, name }) => {
      const picture = hasPicture ? (
        <svg
          aria-hidden='true'
          height='40'
          width='40'
          {...stylex.props(styles.picture)}
        >
          <circle cx='20' cy='20' fill='currentColor' r='20' />
        </svg>
      ) : undefined;

      return (
        <span {...stylex.props(styles.item)}>
          {picture}
          <span>{name}</span>
        </span>
      );
    },
  },
  {
    compact: 'title',
    key: 'status',
    label: 'Status',
    render: ({ status }) => <StatusBadge label={status} tone='info' />,
  },
  { key: 'supplier', label: 'Supplier' },
  { dataType: 'number', key: 'count', label: 'Count' },
  { dataType: 'boolean', key: 'isFragile', label: 'Fragile' },
  {
    key: 'shelf',
    label: 'Shelf',
    render: ({ shelf }) => <StatusBadge label={shelf} tone='neutral' />,
  },
  {
    compact: 'full',
    isFilterable: false,
    key: 'changes',
    label: 'Changes',
    render: ({ changes, name }) => (
      <div {...stylex.props(styles.buttons)}>
        {changes.map((text) => (
          <Button
            aria-label={`${text} ${name}`}
            key={text}
            size='sm'
            variant='outline'
          >
            {text}
          </Button>
        ))}
      </div>
    ),
  },
  {
    key: 'actions',
    label: 'Actions',
    minWidth: 88,
    render: ({ name }) => (
      <Button aria-label={`Open ${name}`} size='sm' variant='outline'>
        Open
      </Button>
    ),
  },
];
