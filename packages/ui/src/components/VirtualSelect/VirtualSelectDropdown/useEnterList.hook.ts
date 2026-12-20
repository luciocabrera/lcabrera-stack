import { useEffect, useEffectEvent } from 'react';

import {
  useActivateSelectedOption,
  useFocusSearch,
} from '#ui/components/VirtualList/contexts/list/actions';

import { useGetIsOpenedByTouch } from '../contexts/meta/selectors';

type UseEnterListArgs = {
  readonly isEnabled: boolean;
};

export const useEnterList = ({ isEnabled }: UseEnterListArgs) => {
  const isOpenedByTouch = useGetIsOpenedByTouch();
  const activateSelectedOption = useActivateSelectedOption();
  const focusSearch = useFocusSearch();

  const enterList = useEffectEvent(() => {
    activateSelectedOption();
    if (!isOpenedByTouch) focusSearch();
  });

  useEffect(() => {
    if (isEnabled) enterList();
  }, [isEnabled]);
};
