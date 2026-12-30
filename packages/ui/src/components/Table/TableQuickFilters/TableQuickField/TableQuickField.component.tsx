import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';

import type { TableQuickFieldProps } from './TableQuickField.types';

import { styles } from './TableQuickField.stylex';

export const TableQuickField = ({
  children,
  customStylex,
  summary,
  summaryId,
  summaryStylex,
}: TableQuickFieldProps) => (
  <div {...stylex.props(styles.field, customStylex)}>
    {children}
    {summary !== undefined && (
      <Text
        customStylex={summaryStylex}
        id={summaryId}
        size='sm'
        tone='secondary'
      >
        {summary}
      </Text>
    )}
  </div>
);
