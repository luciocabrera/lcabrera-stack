import { use } from 'react';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { useTableView } from './useTableView.hook';

export const useGetTableChoices = () => {
  const { features, quickActions } = use(TablePresentationContext);
  const view = useTableView();

  return { areSortSignsShown: features.sortSign, quickActions, view };
};
