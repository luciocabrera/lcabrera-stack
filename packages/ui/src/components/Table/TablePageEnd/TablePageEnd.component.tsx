import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';

import { Button } from '#ui/components/Button';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TablePageEndProps } from './TablePageEnd.types';

import { useGetTableThreshold } from '../contexts/TableConfig/meta/selectors';
import { useFetchMoreData } from '../contexts/TableData/data/actions';
import {
  useGetTableDataError,
  useGetTableHasMore,
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
  useGetTableTotalLoadedRows,
} from '../contexts/TableData/data/selectors';
import { useInfiniteScroll, useScrollResetAfterLoad } from '../hooks';
import { styles } from './TablePageEnd.stylex';

export const TablePageEnd = <TData extends Record<string, unknown>, TResponse>({
  dataSelector,
  dataTotalSelector,
  onLoadMore,
  scrollContainerRef,
}: TablePageEndProps<TData, TResponse>) => {
  const { select, table } = useTranslations();
  const error = useGetTableDataError();
  const hasMore = useGetTableHasMore();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const threshold = useGetTableThreshold();
  const hasRows = useGetTableTotalLoadedRows() !== 0;
  const fetchMoreData = useFetchMoreData<TData, TResponse>();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasFailed = error !== undefined && hasRows && !isLoading;

  const handleRetry = () => {
    void fetchMoreData({ dataSelector, dataTotalSelector, onLoadMore });
  };

  useScrollResetAfterLoad({ scrollContainerRef });
  useInfiniteScroll<TData, TResponse>({
    dataSelector,
    dataTotalSelector,
    fetchMoreData,
    hasMore: hasMore && !isLoading && error === undefined,
    isLoadingMore,
    onLoadMore,
    scrollContainerRef,
    sentinelRef,
    threshold,
  });

  return (
    <div data-testid='table-page-end' {...stylex.props(styles.root)}>
      <div
        aria-hidden
        data-testid='table-scroll-sentinel'
        ref={sentinelRef}
        {...stylex.props(styles.sentinel)}
      />
      <output {...stylex.props(styles.status)}>
        {isLoadingMore && !hasFailed && (
          <span {...stylex.props(styles.notice)}>{select.loadingMore}</span>
        )}
        {Boolean(hasFailed) && (
          <span {...stylex.props(styles.notice)}>{table.loadMoreFailed}</span>
        )}
      </output>
      {Boolean(hasFailed) && (
        <div {...stylex.props(styles.notice)}>
          <Button isBusy={isLoadingMore} onClick={handleRetry}>
            {table.retry}
          </Button>
        </div>
      )}
    </div>
  );
};
