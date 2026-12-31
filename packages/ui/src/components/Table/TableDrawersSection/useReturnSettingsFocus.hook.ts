/**
 * Keeps the focus on a button that shows when a settings panel opens, closes,
 * changes shape or loses its pin button. A dialog gives the focus back to what
 * had it when the dialog opened, which may be gone or hidden by then, and a
 * pinned panel is no dialog.
 */
import { useEffect, useEffectEvent } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useGetTableColumnSelectedKey,
  useGetTableHasPinnedPanelRoom,
  useGetTableIsColumnSettingsOpen,
  useGetTableIsColumnSettingsPinned,
  useGetTableIsTableSettingsOpen,
  useGetTableIsTableSettingsPinned,
  useGetTableLocale,
} from '../contexts/TableConfig/meta/selectors';
import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableWrapperRef } from '../contexts/TableWrapper';
import { focusButtonNamed } from '../utils/focusButtonNamed.service';
import { isRendered } from '../utils/isRendered.service';
import { withLocalizedLabel } from '../utils/withLocalizedLabel.util';

type PanelState = {
  readonly columnKey: string;
  readonly hasRoom: boolean;
  readonly isColumnOpen: boolean;
  readonly isOpen: boolean;
  readonly isPinned: boolean;
};

export const useReturnSettingsFocus = () => {
  const { columnsStore } = useTableConfigContextValue();
  const columnKey = useGetTableColumnSelectedKey<Record<string, unknown>>();
  const hasRoom = useGetTableHasPinnedPanelRoom();
  const isColumnOpen = useGetTableIsColumnSettingsOpen();
  const isColumnPinned = useGetTableIsColumnSettingsPinned();
  const isTableOpen = useGetTableIsTableSettingsOpen();
  const isTablePinned = useGetTableIsTableSettingsPinned();
  const locale = useGetTableLocale();
  const translations = useTranslations();
  const wrapperRef = useTableWrapperRef();
  const isPinned = isColumnOpen ? isColumnPinned : isTablePinned;
  const isOpen = isColumnOpen || isTableOpen;

  const keepFocus = useEffectEvent((before: PanelState) => {
    const hasNewShape =
      isPinned !== before.isPinned || hasRoom !== before.hasRoom;
    const hasChanged = isOpen !== before.isOpen || (isOpen && hasNewShape);

    if (!hasChanged) return;

    const { activeElement } = document;
    const hasFocus =
      activeElement !== null &&
      activeElement !== document.body &&
      isRendered(activeElement);

    if (hasFocus) return;

    const { normalizedColumns } = columnsStore.get();
    const column = before.isColumnOpen
      ? withLocalizedLabel({
          column: normalizedColumns[before.columnKey],
          locale,
          translations,
        })
      : undefined;
    const { sidePanel, table } = translations;

    focusButtonNamed({
      container: wrapperRef.current,
      names: [
        ...(column === undefined ? [] : [table.columnActions(column.label)]),
        table.settings,
        sidePanel.unpin,
        sidePanel.close,
      ],
    });
  });

  useEffect(
    () => () => {
      keepFocus({ columnKey, hasRoom, isColumnOpen, isOpen, isPinned });
    },
    [columnKey, hasRoom, isColumnOpen, isOpen, isPinned],
  );
};
