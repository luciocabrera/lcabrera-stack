/**
 * Gives the focus back when a settings panel closes and nothing on the page has
 * it. A dialog gives it back to what had it when the dialog opened, which after
 * a pin and an unpin is a button that is gone, and a pinned panel is no dialog.
 */
import { useEffect, useEffectEvent } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useGetTableColumnSelectedKey,
  useGetTableIsColumnSettingsOpen,
  useGetTableIsTableSettingsOpen,
  useGetTableLocale,
} from '../contexts/TableConfig/meta/selectors';
import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableWrapperRef } from '../contexts/TableWrapper';
import { focusButtonNamed } from '../utils/focusButtonNamed.service';
import { withLocalizedLabel } from '../utils/withLocalizedLabel.util';

export const useReturnSettingsFocus = () => {
  const { columnsStore } = useTableConfigContextValue();
  const columnKey = useGetTableColumnSelectedKey<Record<string, unknown>>();
  const isColumnOpen = useGetTableIsColumnSettingsOpen();
  const isTableOpen = useGetTableIsTableSettingsOpen();
  const locale = useGetTableLocale();
  const translations = useTranslations();
  const wrapperRef = useTableWrapperRef();
  const openedColumnKey = isColumnOpen ? columnKey : undefined;
  const isOpen = isColumnOpen || isTableOpen;

  const returnFocus = useEffectEvent((closedColumnKey = '') => {
    if (isOpen || document.activeElement !== document.body) return;

    const { normalizedColumns } = columnsStore.get();
    const column = withLocalizedLabel({
      column: normalizedColumns[closedColumnKey],
      locale,
      translations,
    });
    const { table } = translations;

    focusButtonNamed({
      container: wrapperRef.current,
      names:
        column === undefined
          ? [table.settings]
          : [table.columnActions(column.label), table.settings],
    });
  });

  useEffect(() => {
    if (!isOpen) return;

    return () => {
      returnFocus(openedColumnKey);
    };
  }, [isOpen, openedColumnKey]);
};
