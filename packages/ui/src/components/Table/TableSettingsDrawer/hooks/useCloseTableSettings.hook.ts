import { useSetTableIsTableSettingsOpen } from '#ui/components/Table/contexts/TableConfig/meta/actions';

import { useResetTableSettings } from '../TableDrawerContext/actions';

type UseCloseTableSettingsArgs = {
  readonly isBusy: boolean;
};

export const useCloseTableSettings = ({
  isBusy,
}: UseCloseTableSettingsArgs) => {
  const resetTableDrawerSettings = useResetTableSettings();
  const setTableIsTableSettingsOpen = useSetTableIsTableSettingsOpen();

  return () => {
    if (isBusy) {
      return;
    }

    resetTableDrawerSettings();
    setTableIsTableSettingsOpen(false);
  };
};
