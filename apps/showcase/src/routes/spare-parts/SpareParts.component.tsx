import { Table } from '@lcabrera/ui/components/Table';
import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';

import { SPARE_PART_COLUMNS, SPARE_PARTS } from './SpareParts.constants';
import { styles } from './SpareParts.stylex';

export const SpareParts = () => (
  <>
    <Link to='/swatches'>Before the parts</Link>
    <div {...stylex.props(styles.page)}>
      <Table
        aria-label='Spare parts'
        columns={SPARE_PART_COLUMNS}
        features={{ columnMenu: false }}
        response={SPARE_PARTS}
      />
    </div>
    <Link to='/swatches'>After the parts</Link>
  </>
);
