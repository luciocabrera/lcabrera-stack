import { useEffect, useEffectEvent } from 'react';

import {
  useActivateSelectedOption,
  useClearSearch,
  useFocusSearch,
} from '#ui/components/VirtualList/contexts/list/actions';

import { useGetIsOpenedByTouch } from '../contexts/meta/selectors';

type UseEnterListArgs = {
  readonly isEnabled: boolean;
};

export const useEnterList = ({ isEnabled }: UseEnterListArgs) => {
  const isOpenedByTouch = useGetIsOpenedByTouch();
  const activateSelectedOption = useActivateSelectedOption();
  const clearSearch = useClearSearch();
  const focusSearch = useFocusSearch();

  const enterList = useEffectEvent(() => {
    activateSelectedOption();
    if (!isOpenedByTouch) focusSearch();
  });

  const leaveList = useEffectEvent(() => {
    clearSearch();
  });

  useEffect(() => {
    if (!isEnabled) return;

    enterList();

    return () => {
      leaveList();
    };
  }, [isEnabled]);
};
