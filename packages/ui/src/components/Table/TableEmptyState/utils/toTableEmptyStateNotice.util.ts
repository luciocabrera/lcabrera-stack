import type { TableResponseError } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

type ToTableEmptyStateNoticeArgs = {
  readonly columnName: string | undefined;
  readonly error: TableResponseError | undefined;
  readonly labels: Labels['table'];
  readonly titleSingular: string | undefined;
};

export const toTableEmptyStateNotice = ({
  columnName,
  error,
  labels,
  titleSingular,
}: ToTableEmptyStateNoticeArgs) => {
  if (error === undefined)
    return { message: labels.empty, title: titleSingular };

  if (error.kind === 'grouping-refused')
    return {
      message: error.message,
      title:
        columnName === undefined || error.reason !== 'column-not-groupable'
          ? labels.groupingRefused
          : labels.groupingByColumnRefused(columnName),
    };

  return {
    message: error.message,
    title: error.kind === 'db-canceled' ? labels.timedOut : labels.loadFailed,
  };
};
