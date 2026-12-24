import * as stylex from '@stylexjs/stylex';

import type { TableGroupKeyDrawnContentProps } from './TableGroupKeyDrawnContent.types';

import { tableGroupKeyDrawnContentStyles } from './TableGroupKeyDrawnContent.stylex';

export const TableGroupKeyDrawnContent = ({
  after,
  before,
  renderedKey,
}: TableGroupKeyDrawnContentProps) => (
  <span {...stylex.props(tableGroupKeyDrawnContentStyles.row)}>
    <span {...stylex.props(tableGroupKeyDrawnContentStyles.wording)}>
      {before}
    </span>
    <span {...stylex.props(tableGroupKeyDrawnContentStyles.drawn)}>
      {renderedKey}
    </span>
    <span {...stylex.props(tableGroupKeyDrawnContentStyles.wording)}>
      {after}
    </span>
  </span>
);
