import { usePersistCookieAction } from '#ui/hooks/usePersistCookieAction.hook';
import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';
import { getAppScopedCookieKey } from '#ui/utils/storage';
import { serializeTableWidths } from '#ui/utils/tableWidths/serializeTableWidths.util';
import { TABLE_WIDTHS_COOKIE_KEY } from '#ui/utils/tableWidths/tableWidths.constants';
import { withTableWidths } from '#ui/utils/tableWidths/withTableWidths.util';

import { useGlobalSettingsContextValue } from '../useGlobalSettingsContextValue.hook';

type SaveTableWidthsArgs = {
  readonly tableKey: string;
  readonly widths: Readonly<Record<string, number>>;
};

export const useSaveTableWidths = () => {
  const { appId, isPersisted, settingsStore } = useGlobalSettingsContextValue();
  const persistCookie = usePersistCookieAction({
    fetcherKey: 'persist-table-widths',
  });

  return ({ tableKey, widths }: SaveTableWidthsArgs) => {
    const tableWidths = withTableWidths({
      saved: settingsStore.get().tableWidths,
      tableKey,
      widths,
    });

    settingsStore.set({ tableWidths });

    if (!isPersisted) return;

    persistCookie([
      buildPersistCookieEntry({
        key: getAppScopedCookieKey({ appId, key: TABLE_WIDTHS_COOKIE_KEY }),
        value: serializeTableWidths(tableWidths),
      }),
    ]);
  };
};
