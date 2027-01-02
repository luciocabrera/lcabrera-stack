import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { Button } from '@lcabrera/ui/components/Button';
import { TextInput } from '@lcabrera/ui/components/TextInput';
import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';

import type { SparePart } from './SpareParts.types';

import { styles } from './SpareParts.stylex';

export const SPARE_PARTS: readonly SparePart[] = Array.from(
  { length: 200 },
  (_, index) => ({
    id: index + 1,
    name: `Part ${index + 1}`,
    stock: (index * 7) % 40,
    supplier: `Supplier ${(index % 9) + 1}`,
  }),
);

export const SPARE_PART_COLUMNS: readonly TableColumn<SparePart>[] = [
  {
    dataType: 'number',
    isPrimaryKey: true,
    key: 'id',
    label: 'Number',
    minWidth: 100,
  },
  {
    key: 'name',
    label: 'Part',
    minWidth: 160,
    render: ({ id, name }) => <Link to={`/swatches?part=${id}`}>{name}</Link>,
  },
  {
    key: 'supplier',
    label: 'Supplier',
    minWidth: 160,
    render: ({ supplier }) => <Link to='/loans'>{supplier}</Link>,
  },
  {
    key: 'stock',
    label: 'Count',
    minWidth: 260,
    render: ({ name, stock }) => (
      <div {...stylex.props(styles.count)}>
        <TextInput
          aria-label={`Count of ${name}`}
          defaultValue={String(stock)}
          inputMode='numeric'
        />
        <Button
          aria-label={`Save ${name}`}
          customStylex={styles.save}
          size='mini'
        >
          Save
        </Button>
      </div>
    ),
  },
];
