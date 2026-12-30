import { useEffect, useRef, useState } from 'react';

import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';

import type { TableQuickDayProps } from './TableQuickDay.types';

import { quickControlStyles } from '../../quickControl.stylex';
import { syncDayInput } from './syncDayInput.service';

const DELETE_KEYS = new Set(['Backspace', 'Delete']);

export const TableQuickDay = ({
  day,
  descriptionId,
  isDisabled,
  isHeld,
  label,
  onSettle,
  onTake,
}: TableQuickDayProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [firstDay] = useState(day);

  useEffect(() => {
    if (!isHeld) syncDayInput({ day, input: inputRef.current });
  }, [day, isHeld]);

  return (
    <TextInput
      aria-describedby={descriptionId}
      autoComplete='off'
      customStylex={quickControlStyles.control}
      defaultValue={firstDay}
      disabled={isDisabled}
      label={label}
      onBlur={onSettle}
      onInput={({ currentTarget }) => {
        onTake(currentTarget);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;

        event.preventDefault();

        if (!isHeld) onSettle();
      }}
      onKeyUp={({ currentTarget, key }) => {
        if (DELETE_KEYS.has(key)) onTake(currentTarget);
      }}
      ref={inputRef}
      type='date'
      {...PASSWORD_MANAGER_IGNORE_PROPS}
    />
  );
};
