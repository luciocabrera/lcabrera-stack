import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { LockIcon } from '#ui/components/Icons';
import { ToggleSwitch } from '#ui/components/ToggleSwitch';
import { ICON_SIZE_SM } from '#ui/design-system/constants';

import type { SwitchListItemProps } from './SwitchListItem.types';

import { styles } from './SwitchListItem.stylex';

export const SwitchListItem = ({
  isBusy,
  isLocked,
  label,
  switches,
}: SwitchListItemProps) => {
  const id = useId();

  return (
    <div {...stylex.props(styles.item)}>
      {Boolean(isLocked) && <LockIcon size={ICON_SIZE_SM} />}
      <span {...stylex.props(styles.label)} id={id} title={label}>
        {label}
      </span>
      {switches.map(({ isChecked, label: switchLabel, onChange }, index) => {
        const switchLabelId = `${id}-${index}`;

        return (
          <ToggleSwitch
            aria-labelledby={`${switchLabelId} ${id}`}
            isBusy={isBusy}
            isChecked={isChecked}
            isDisabled={isLocked}
            key={switchLabel}
            label={switchLabel}
            labelId={switchLabelId}
            onChange={onChange}
          />
        );
      })}
    </div>
  );
};
