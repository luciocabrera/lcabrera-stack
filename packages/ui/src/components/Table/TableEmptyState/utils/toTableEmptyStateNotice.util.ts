import type { TableResponseError } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

type ToTableEmptyStateNoticeArgs = {
  readonly columnName: string | undefined;
  readonly error: TableResponseError | undefined;
  readonly titleSingular: string | undefined;
  readonly translations: Translations['table'];
};

export const toTableEmptyStateNotice = ({
  columnName,
  error,
  titleSingular,
  translations,
}: ToTableEmptyStateNoticeArgs) => {
  if (error === undefined)
    return { message: translations.empty, title: titleSingular };

  if (error.kind === 'grouping-refused')
    return {
      message: error.message,
      title:
        columnName === undefined || error.reason !== 'column-not-groupable'
          ? translations.groupingRefused
          : translations.groupingByColumnRefused(columnName),
    };

  return {
    message: error.message,
    title:
      error.kind === 'db-canceled'
        ? translations.timedOut
        : translations.loadFailed,
  };
};
