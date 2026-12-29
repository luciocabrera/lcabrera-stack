import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import type { TableRowActionButtonProps } from './TableRowActionButton.types';

import { TableRowActionControl } from '../TableRowActionControl/TableRowActionControl.component';
import { styles } from '../TableRowActionsMenu.stylex';

export const TableRowActionButton = ({
  action,
  isLoadingState,
  layout,
  rowLabel,
}: TableRowActionButtonProps) => {
  const reasonId = useId();
  const { disabledReason, icon, label } = action;

  return (
    <div data-row-action='single'>
      <TableRowActionControl
        action={action}
        ariaLabel={rowLabel === '' ? undefined : `${label}: ${rowLabel}`}
        customStylex={[
          styles.single,
          layout === 'static' && styles.singleFitsText,
        ]}
        icon={icon}
        isLoadingState={isLoadingState}
        reasonId={reasonId}
        size='sm'
        tooltipContent={disabledReason}
        variant='outline'
      />
      {disabledReason !== undefined && (
        <span id={reasonId} {...stylex.props(styles.singleReason)}>
          {disabledReason}
        </span>
      )}
    </div>
  );
};
