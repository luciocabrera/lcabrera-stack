import * as stylex from '@stylexjs/stylex';

import { Text } from '#ui/components/Text';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickFieldProps } from './TableQuickField.types';

import {
  useGetTableIsLoading,
  useGetTableTotalRows,
} from '../../contexts/TableData/data/selectors';
import { styles } from './TableQuickField.stylex';

export const TableQuickField = ({
  children,
  hasWritten,
  isSummaryHidden = false,
  isWide = false,
  summary,
  summaryId,
}: TableQuickFieldProps) => {
  const { table } = useTranslations();
  const isLoading = useGetTableIsLoading();
  const totalRows = useGetTableTotalRows();
  const announcement =
    hasWritten && !isLoading ? table.rowCount(totalRows) : '';

  return (
    <div {...stylex.props(styles.field, isWide && styles.wide)}>
      {children}
      {summary !== undefined && (
        <Text
          customStylex={
            isSummaryHidden ? accessibility.visuallyHidden : undefined
          }
          id={summaryId}
          size='sm'
          tone='secondary'
        >
          {summary}
        </Text>
      )}
      <output {...stylex.props(accessibility.visuallyHidden)}>
        {announcement}
      </output>
    </div>
  );
};
