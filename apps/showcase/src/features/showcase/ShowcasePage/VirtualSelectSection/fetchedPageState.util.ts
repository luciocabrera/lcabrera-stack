import type { VirtualListDataState } from '@lcabrera/ui/components/VirtualList';

type FetchedPageStateArgs = {
  readonly items: readonly string[];
  readonly loadedCount: number;
};

export const fetchedPageState = ({
  items,
  loadedCount,
}: FetchedPageStateArgs): VirtualListDataState => ({
  data: items.slice(0, loadedCount),
  hasMore: loadedCount < items.length,
  isLoading: false,
  isLoadingMore: false,
  totalCount: items.length,
});
