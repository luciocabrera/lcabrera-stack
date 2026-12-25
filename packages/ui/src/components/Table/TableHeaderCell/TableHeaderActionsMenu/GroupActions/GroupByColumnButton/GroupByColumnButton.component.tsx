import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import {
  deriveToggleCommandState,
  GROUP_BY_COLUMN_COMMAND,
} from '#ui/components/Table/commands';
import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useToggleTableGroupKey } from '#ui/components/Table/contexts/TableConfig/grouping/actions';
import { useGetTableGroupingKeys } from '#ui/components/Table/contexts/TableConfig/grouping/selectors';
import {
  useGetTableColumnGroupingCapability,
  useGetTableIsGroupingLocked,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { MAX_TABLE_GROUP_KEYS } from '#ui/components/Table/Table.constants';
import { tableActionsPopoverStyles } from '#ui/components/Table/TableActionsPopover';
import { resolveGroupKeyAvailability } from '#ui/components/Table/utils/resolveGroupKeyAvailability.util';
import { resolveInitialGroupKeyPeriod } from '#ui/components/Table/utils/resolveInitialGroupKeyPeriod.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { GroupByColumnButtonProps } from './GroupByColumnButton.types';

export const GroupByColumnButton = <TData,>({
  columnKey,
  onClose,
}: GroupByColumnButtonProps<TData>) => {
  const translations = useTranslations();
  const toggleGroupKey = useToggleTableGroupKey();
  const groupingKeys = useGetTableGroupingKeys();
  const column = useGetNormalizedColumn<TData>(columnKey);
  const capability = useGetTableColumnGroupingCapability(String(columnKey));
  const isGroupingLocked = useGetTableIsGroupingLocked();
  const { isGroupable, refusal } = resolveGroupKeyAvailability<TData>({
    capability,
    column,
  });
  const { icon: GroupByColumnCommandIcon } = GROUP_BY_COLUMN_COMMAND;

  if (isGroupingLocked) return;

  const isApplied = groupingKeys.includes(String(columnKey));
  const isAtDepthCap = groupingKeys.length >= MAX_TABLE_GROUP_KEYS;
  const { isActive, isEnabled } = deriveToggleCommandState({
    current: isApplied ? String(columnKey) : undefined,
    isDisabled: isApplied || !isGroupable || isAtDepthCap,
    target: String(columnKey),
  });

  const resolveTitle = () => {
    if (isApplied) return translations.table.groupedByColumn;
    if (refusal === undefined || isEnabled) return;

    return translations.table.cannotGroup(
      translations.groupKeyRefusals[refusal],
    );
  };

  const title = resolveTitle();

  const handleGroupByColumn = () => {
    toggleGroupKey({
      columnKey: String(columnKey),
      period: resolveInitialGroupKeyPeriod<TData>({ capability, column }),
    });
    onClose();
  };

  return (
    <Button
      aria-pressed={isActive}
      customStylex={tableActionsPopoverStyles.menuItem}
      icon={
        <span {...stylex.props(tableActionsPopoverStyles.menuIcon)}>
          <GroupByColumnCommandIcon size={16} />
        </span>
      }
      isDisabled={!isEnabled}
      onClick={handleGroupByColumn}
      orientation='horizontal'
      size='mini'
      {...(title !== undefined && { title })}
      variant={isActive ? 'primary' : 'ghost'}
    >
      {translations.commands.groupByColumn}
    </Button>
  );
};
