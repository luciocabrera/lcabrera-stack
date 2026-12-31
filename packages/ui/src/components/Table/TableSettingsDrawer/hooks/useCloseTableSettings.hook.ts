import { useSetTableIsTableSettingsOpen } from '#ui/components/Table/contexts/TableConfig/meta/actions';
import { useGetTableIsTableSettingsPinned } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTableWrapperRef } from '#ui/components/Table/contexts/TableWrapper';
import { focusButtonNamed } from '#ui/components/Table/utils/focusButtonNamed.service';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useResetTableSettings } from '../TableDrawerContext/actions';

type UseCloseTableSettingsArgs = {
  readonly isBusy: boolean;
};

export const useCloseTableSettings = ({
  isBusy,
}: UseCloseTableSettingsArgs) => {
  const isPinned = useGetTableIsTableSettingsPinned();
  const resetTableDrawerSettings = useResetTableSettings();
  const setTableIsTableSettingsOpen = useSetTableIsTableSettingsOpen();
  const { table } = useTranslations();
  const wrapperRef = useTableWrapperRef();

  return () => {
    if (isBusy) {
      return;
    }

    resetTableDrawerSettings();
    setTableIsTableSettingsOpen(false);

    if (isPinned) {
      focusButtonNamed({
        container: wrapperRef.current,
        names: [table.settings],
      });
    }
  };
};
