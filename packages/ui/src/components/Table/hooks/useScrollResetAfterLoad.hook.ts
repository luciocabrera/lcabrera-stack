import { useEffect, useEffectEvent, useRef } from 'react';

import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '../contexts/TableData/data/selectors';

type UseScrollResetAfterLoadArgs = {
  readonly isEnabled: boolean;
  readonly startAtTop: () => void;
};

export const useScrollResetAfterLoad = ({
  isEnabled,
  startAtTop,
}: UseScrollResetAfterLoadArgs) => {
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const wasLoadingRef = useRef(isLoading);

  const onLoadEnd = useEffectEvent(() => {
    if (isEnabled) startAtTop();
  });

  useEffect(() => {
    const wasLoading = wasLoadingRef.current;

    if (wasLoading && !isLoading && !isLoadingMore) onLoadEnd();

    wasLoadingRef.current = isLoading;
  }, [isLoading, isLoadingMore]);
};
