import { use } from 'react';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { useQuickFilterBar } from './useQuickFilterBar.hook';
import { useTableView } from './useTableView.hook';

export const useGetTableChoices = () => {
  const { features, quickActions } = use(TablePresentationContext);
  const { choices } = useQuickFilterBar();
  const view = useTableView();

  return {
    areSortSignsShown: features.sortSign,
    quickActions,
    quickFilters: choices,
    view,
  };
};
