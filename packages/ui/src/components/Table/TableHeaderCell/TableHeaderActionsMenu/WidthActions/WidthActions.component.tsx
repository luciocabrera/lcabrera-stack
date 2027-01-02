import { ResetColumnWidthsButton } from '#ui/components/Table/ResetColumnWidthsButton/ResetColumnWidthsButton.component';
import {
  TableActionsPopoverSeparator,
  tableActionsPopoverStyles,
} from '#ui/components/Table/TableActionsPopover';

import type { WidthActionsProps } from './WidthActions.types';

export const WidthActions = ({ hasSeparator, onClose }: WidthActionsProps) => (
  <>
    {Boolean(hasSeparator) && <TableActionsPopoverSeparator />}
    <ResetColumnWidthsButton
      customStylex={tableActionsPopoverStyles.menuItem}
      onReset={onClose}
    />
  </>
);
