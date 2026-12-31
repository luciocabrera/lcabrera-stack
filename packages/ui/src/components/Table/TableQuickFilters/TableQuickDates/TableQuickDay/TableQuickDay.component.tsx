import { useEffect, useRef } from 'react';

import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';

import type { TableQuickDayProps } from './TableQuickDay.types';

import { quickControlStyles } from '../../quickControl.stylex';
import { syncDayInput } from './syncDayInput.service';

const DELETE_KEYS = new Set(['Backspace', 'Delete']);

export const TableQuickDay = ({
  appliedDay,
  day,
  descriptionId,
  isDisabled,
  isHeld,
  isInvalid,
  label,
  onSettle,
  onTake,
}: TableQuickDayProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const shownRef = useRef({ day, isHeld });

  useEffect(() => {
    const { current: shown } = shownRef;
    shownRef.current = { day, isHeld };

    if (isHeld || (shown.day === day && !shown.isHeld)) return;

    syncDayInput({ day, input: inputRef.current });
  }, [day, isHeld]);

  return (
    <TextInput
      aria-describedby={descriptionId}
      aria-invalid={isInvalid ? true : undefined}
      autoComplete='off'
      customStylex={quickControlStyles.control}
      defaultValue={appliedDay}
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
