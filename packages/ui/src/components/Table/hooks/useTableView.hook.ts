import { use } from 'react';

import { useGlobalTableDensityDefaults } from '../contexts/TableConfig/meta/useGlobalTableDensityDefaults.hook';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';

export const useTableView = () => {
  const { viewMode, viewSwitchKey } = use(TablePresentationContext);
  const { views } = useGlobalTableDensityDefaults();

  return viewSwitchKey === undefined
    ? viewMode
    : (views?.[viewSwitchKey] ?? viewMode);
};
