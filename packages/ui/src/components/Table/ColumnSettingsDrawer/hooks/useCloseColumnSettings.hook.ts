import { useGetTableIsColumnSettingsPinned } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTableWrapperRef } from '#ui/components/Table/contexts/TableWrapper';
import { focusButtonNamed } from '#ui/components/Table/utils/focusButtonNamed.service';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useResetAllColumnDrawerSettings } from '../ColumnDrawerContext/actions';

type UseCloseColumnSettingsArgs = {
  readonly columnLabel: string;
  readonly isBusy: boolean;
};

export const useCloseColumnSettings = ({
  columnLabel,
  isBusy,
}: UseCloseColumnSettingsArgs) => {
  const isPinned = useGetTableIsColumnSettingsPinned();
  const resetAllColumnDrawerSettings = useResetAllColumnDrawerSettings();
  const { table } = useTranslations();
  const wrapperRef = useTableWrapperRef();

  return () => {
    if (isBusy) {
      return;
    }

    resetAllColumnDrawerSettings(true);

    if (isPinned) {
      focusButtonNamed({
        container: wrapperRef.current,
        names: [table.columnActions(columnLabel), table.settings],
      });
    }
  };
};
