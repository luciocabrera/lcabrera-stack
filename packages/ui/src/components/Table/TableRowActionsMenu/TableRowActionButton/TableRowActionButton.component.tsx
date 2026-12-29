import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { Tooltip } from '#ui/components/Tooltip';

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

  const control = (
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
      variant='outline'
    />
  );

  return (
    <div data-row-action='single'>
      {disabledReason === undefined ? (
        control
      ) : (
        <Tooltip
          content={disabledReason}
          customStylex={styles.singleTooltip}
          isChildInteractive
        >
          {control}
        </Tooltip>
      )}
      {disabledReason !== undefined && (
        <span id={reasonId} {...stylex.props(styles.singleReason)}>
          {disabledReason}
        </span>
      )}
    </div>
  );
};
