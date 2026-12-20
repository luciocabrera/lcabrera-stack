import { getSelectedIndex } from '../../../utils/getSelectedIndex.util';
import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';

export const useActivateSelectedOption = () => {
  const { dataStore, listStore } = useVirtualListContextValue();

  return () => {
    listStore.set({ activeIndex: getSelectedIndex(dataStore.get()) });
  };
};
