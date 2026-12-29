import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { REPAIR_COLUMNS, REPAIRS } from '../ViewTables/ViewTables.constants';
import { styles } from '../ViewTables/ViewTables.stylex';
import { toRepairActions } from './toRepairActions.util';

export const RowActionsTables = () => {
  const [message, setMessage] = useState('');

  const renderRepairs = (title: string) => (
    <Table
      columns={[
        ...REPAIR_COLUMNS,
        {
          key: 'actions',
          label: 'Actions',
          rowActions: ({ item }) =>
            toRepairActions({ item, onDone: setMessage }),
        },
      ]}
      compactLayout='cards'
      features={{ columnMenu: true }}
      layout='static'
      response={REPAIRS}
      title={title}
    />
  );

  return (
    <>
      <div {...stylex.props(styles.box)}>
        {renderRepairs('Repairs with actions')}
      </div>
      <div {...stylex.props(styles.box, styles.narrow)}>
        {renderRepairs('Repairs with actions in a narrow box')}
      </div>
      <p role='status'>{message}</p>
    </>
  );
};
