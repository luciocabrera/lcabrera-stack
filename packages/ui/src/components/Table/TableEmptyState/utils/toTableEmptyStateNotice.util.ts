import type {
  TableEmptyNotice,
  TableResponseError,
} from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

type ToTableEmptyStateNoticeArgs = {
  readonly columnName: string | undefined;
  readonly emptyNotice: TableEmptyNotice;
  readonly emptySearchMessage: string | undefined;
  readonly error: TableResponseError | undefined;
  readonly hasFilters: boolean;
  readonly hasReversedRange: boolean;
  readonly searchText: string;
  readonly titleSingular: string | undefined;
  readonly translations: Translations['table'];
};

export const toTableEmptyStateNotice = ({
  columnName,
  emptyNotice,
  emptySearchMessage,
  error,
  hasFilters,
  hasReversedRange,
  searchText,
  titleSingular,
  translations,
}: ToTableEmptyStateNoticeArgs) => {
  if (error === undefined) {
    if (hasReversedRange)
      return {
        message: translations.datesReversed,
        title: translations.emptyFilters,
      };

    if (searchText !== '')
      return {
        message: emptySearchMessage ?? translations.emptySearchHint,
        title: translations.emptySearch(searchText),
      };

    return hasFilters
      ? {
          message: translations.emptyFiltersHint,
          title: translations.emptyFilters,
        }
      : {
          message: emptyNotice.message ?? translations.empty,
          title: emptyNotice.title ?? titleSingular,
        };
  }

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
