import * as stylex from '@stylexjs/stylex';

import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickRowCountProps } from './TableQuickRowCount.types';

import {
  useGetTableIsLoading,
  useGetTableTotalRows,
} from '../../contexts/TableData/data/selectors';

export const TableQuickRowCount = ({ hasWritten }: TableQuickRowCountProps) => {
  const { table } = useTranslations();
  const isLoading = useGetTableIsLoading();
  const totalRows = useGetTableTotalRows();

  return (
    <output {...stylex.props(accessibility.visuallyHidden)}>
      {hasWritten && !isLoading ? table.rowCount(totalRows) : ''}
    </output>
  );
};
