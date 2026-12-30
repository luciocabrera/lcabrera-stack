import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { useGetTableIsGroupingEnabled } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { ResetColumnWidthsButton } from '#ui/components/Table/ResetColumnWidthsButton/ResetColumnWidthsButton.component';
import {
  TableActionsPopover,
  TableActionsPopoverSeparator,
  tableActionsPopoverStyles,
} from '#ui/components/Table/TableActionsPopover';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableHeaderActionsMenuProps } from './TableHeaderActionsMenu.types';

import { GroupActions } from './GroupActions/GroupActions.component';
import { ManageColumnAction } from './ManageColumnAction/ManageColumnAction.component';
import { PinAndHideActions } from './PinAndHideActions/PinAndHideActions.component';
import { SortActions } from './SortActions/SortActions.component';
import { tableHeaderActionsMenuStyles } from './TableHeaderActionsMenu.stylex';

export const TableHeaderActionsMenu = <TData,>({
  columnKey,
  columnLabel,
  hasSettings,
  isSortable,
  isStatic,
  pinSide,
  sortDirection,
}: TableHeaderActionsMenuProps<TData>) => {
  const translations = useTranslations();
  const isGroupingEnabled = useGetTableIsGroupingEnabled();
  const hasSorting = Boolean(isSortable);
  const hasPinAndHide = !isStatic;
  const hasManage = Boolean(hasSettings);
  const { features, layout } = use(TablePresentationContext);
  const hasWidths = Boolean(layout === 'static' && features.resize);

  if (
    !hasSorting &&
    !isGroupingEnabled &&
    !hasPinAndHide &&
    !hasWidths &&
    !hasManage
  )
    return;

  const isManageTheOnlySection =
    isStatic && !isSortable && !isGroupingEnabled && !hasWidths;
  const hasSectionAbovePinAndHide = Boolean(hasSorting || isGroupingEnabled);
  const hasSectionAboveWidths = Boolean(
    hasSectionAbovePinAndHide || hasPinAndHide,
  );

  return (
    <TableActionsPopover
      ariaLabel={translations.table.columnActions(columnLabel)}
      customStylex={tableHeaderActionsMenuStyles.trigger}
      label={translations.table.columnActions(columnLabel)}
    >
      {({ closeMenu }) => (
        <div {...stylex.props(tableActionsPopoverStyles.menuActions)}>
          {hasSorting && (
            <SortActions<TData>
              columnKey={columnKey}
              onClose={closeMenu}
              sortDirection={sortDirection}
            />
          )}
          {isGroupingEnabled && (
            <>
              {hasSorting && <TableActionsPopoverSeparator />}
              <GroupActions<TData> columnKey={columnKey} onClose={closeMenu} />
            </>
          )}
          {hasPinAndHide && (
            <>
              {hasSectionAbovePinAndHide && <TableActionsPopoverSeparator />}
              <PinAndHideActions<TData>
                columnKey={columnKey}
                onClose={closeMenu}
                pinSide={pinSide}
              />
            </>
          )}
          {hasWidths && (
            <>
              {hasSectionAboveWidths && <TableActionsPopoverSeparator />}
              <ResetColumnWidthsButton
                customStylex={tableActionsPopoverStyles.menuItem}
                onReset={closeMenu}
              />
            </>
          )}
          {hasManage && (
            <>
              {!isManageTheOnlySection && <TableActionsPopoverSeparator />}
              <ManageColumnAction<TData>
                columnKey={columnKey}
                onClose={closeMenu}
              />
            </>
          )}
        </div>
      )}
    </TableActionsPopover>
  );
};
