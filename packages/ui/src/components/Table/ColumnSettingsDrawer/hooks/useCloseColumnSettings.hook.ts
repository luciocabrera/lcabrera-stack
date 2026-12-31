import { useResetAllColumnDrawerSettings } from '../ColumnDrawerContext/actions';

type UseCloseColumnSettingsArgs = {
  readonly isBusy: boolean;
};

export const useCloseColumnSettings = ({
  isBusy,
}: UseCloseColumnSettingsArgs) => {
  const resetAllColumnDrawerSettings = useResetAllColumnDrawerSettings();

  return () => {
    if (isBusy) {
      return;
    }

    resetAllColumnDrawerSettings(true);
  };
};
