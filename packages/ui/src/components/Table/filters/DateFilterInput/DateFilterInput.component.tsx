import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type {
  DateFilterInputProps,
  UpdateDateFilterArgs,
} from './DateFilterInput.types';

import { NO_AUTOFILL_INPUT_PROPS } from '../filters.constants';
import { styles } from './DateFilterInput.stylex';
import { computeInitialEndDate, computeInitialValue } from './utils';

export const DateFilterInput = ({
  filter,
  onChange,
  operator,
}: DateFilterInputProps) => {
  const translations = useTranslations();
  const initialValue = computeInitialValue(filter);
  const initialEndDate = computeInitialEndDate(filter);

  const [value, setValue] = useState(initialValue);
  const [endDate, setEndDate] = useState(initialEndDate);

  const updateFilter = ({ end, val }: UpdateDateFilterArgs) => {
    if (operator === 'between') {
      onChange({
        operator: 'between',
        type: 'date',
        value: val,
        value2: end || undefined,
      });
      return;
    }
    onChange({
      operator,
      type: 'date',
      value: val,
    });
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    updateFilter({ end: endDate, val: newValue });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEndDate = e.target.value;
    setEndDate(newEndDate);
    updateFilter({ end: newEndDate, val: value });
  };

  return (
    <div {...stylex.props(styles.container)}>
      {operator === 'between' ? (
        <div {...stylex.props(styles.inputGroup)}>
          <input
            {...NO_AUTOFILL_INPUT_PROPS}
            onChange={handleValueChange}
            type='date'
            value={value}
            {...stylex.props(styles.input)}
          />
          <span {...stylex.props(styles.separator)}>
            {translations.filters.rangeSeparator}
          </span>
          <input
            {...NO_AUTOFILL_INPUT_PROPS}
            onChange={handleEndDateChange}
            type='date'
            value={endDate}
            {...stylex.props(styles.input)}
          />
        </div>
      ) : (
        <input
          {...NO_AUTOFILL_INPUT_PROPS}
          onChange={handleValueChange}
          type='date'
          value={value}
          {...stylex.props(styles.input)}
        />
      )}
    </div>
  );
};
