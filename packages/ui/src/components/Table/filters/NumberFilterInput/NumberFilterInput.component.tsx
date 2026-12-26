import * as stylex from '@stylexjs/stylex';
import { useId, useState } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { parseDecimalInput } from '#ui/utils/decimalInput/parseDecimalInput.util';
import { toDecimalInputText } from '#ui/utils/decimalInput/toDecimalInputText.util';

import type {
  NumberFilterInputProps,
  UpdateFilterArgs,
} from './NumberFilterInput.types';

import { NO_AUTOFILL_INPUT_PROPS } from '../filters.constants';
import { useNumberFilterLocale } from './hooks/useNumberFilterLocale.hook';
import { styles } from './NumberFilterInput.stylex';
import {
  computeInitialMaxValue,
  computeInitialValue,
  toFilterBound,
} from './utils';

export const NumberFilterInput = <TData,>({
  columnKey,
  filter,
  onChange,
  operator,
}: NumberFilterInputProps<TData>) => {
  const translations = useTranslations();
  const locale = useNumberFilterLocale(columnKey);
  const errorId = useId();

  const [text, setText] = useState(() =>
    toDecimalInputText({ locale, value: computeInitialValue(filter) }),
  );
  const [maxText, setMaxText] = useState(() =>
    toDecimalInputText({ locale, value: computeInitialMaxValue(filter) }),
  );

  const isBetween = operator === 'between';
  const isInvalid = Number.isNaN(parseDecimalInput({ locale, text }));
  const isMaxInvalid =
    isBetween && Number.isNaN(parseDecimalInput({ locale, text: maxText }));

  const hasInvalidText = isInvalid || isMaxInvalid;

  const updateFilter = ({ nextMaxText, nextText }: UpdateFilterArgs) => {
    const value = toFilterBound({ locale, text: nextText });

    onChange(
      isBetween
        ? {
            operator,
            type: 'number',
            value,
            value2: toFilterBound({ locale, text: nextMaxText }),
          }
        : { operator, type: 'number', value },
    );
  };

  const handleValueChange = (
    event: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const nextText = event.target.value;
    setText(nextText);
    updateFilter({ nextMaxText: maxText, nextText });
  };

  const handleMaxValueChange = (
    event: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const nextMaxText = event.target.value;
    setMaxText(nextMaxText);
    updateFilter({ nextMaxText, nextText: text });
  };

  const valueInput = (
    <input
      {...NO_AUTOFILL_INPUT_PROPS}
      aria-describedby={isInvalid ? errorId : undefined}
      aria-invalid={isInvalid}
      inputMode='decimal'
      onChange={handleValueChange}
      placeholder={
        isBetween
          ? translations.filters.min
          : translations.filters.numberPlaceholder
      }
      type='text'
      value={text}
      {...stylex.props(styles.input, isInvalid && styles.invalid)}
    />
  );

  return (
    <div {...stylex.props(styles.container)}>
      {isBetween ? (
        <div {...stylex.props(styles.inputGroup)}>
          {valueInput}
          <span {...stylex.props(styles.separator)}>
            {translations.filters.rangeSeparator}
          </span>
          <input
            {...NO_AUTOFILL_INPUT_PROPS}
            aria-describedby={isMaxInvalid ? errorId : undefined}
            aria-invalid={isMaxInvalid}
            inputMode='decimal'
            onChange={handleMaxValueChange}
            placeholder={translations.filters.max}
            type='text'
            value={maxText}
            {...stylex.props(styles.input, isMaxInvalid && styles.invalid)}
          />
        </div>
      ) : (
        valueInput
      )}
      {Boolean(hasInvalidText) && (
        <p id={errorId} role='alert' {...stylex.props(styles.error)}>
          {translations.filters.notANumber}
        </p>
      )}
    </div>
  );
};
