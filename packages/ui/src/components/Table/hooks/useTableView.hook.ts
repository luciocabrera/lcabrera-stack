import { use } from 'react';

import { useGlobalTableDisplay } from '../contexts/TableConfig/meta/useGlobalTableDisplay.hook';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { isTableViewMode } from '../utils/isTableViewMode.util';

export const useTableView = () => {
  const { viewMode, viewSwitchKey } = use(TablePresentationContext);
  const { views } = useGlobalTableDisplay();
  const saved =
    viewSwitchKey === undefined ? undefined : views?.[viewSwitchKey];

  return isTableViewMode(saved) ? saved : viewMode;
};
