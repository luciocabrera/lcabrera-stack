import type { InputEvent, KeyboardEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type {
  TableQuickDatesProps,
  TakeDateArgs,
} from './TableQuickDates.types';

import { useGetTableLocale } from '../../contexts/TableConfig/meta/selectors';
import { useGetTableHasPlaceholderRows } from '../../contexts/TableData/data/selectors';
import { getFilterSummary } from '../../filters/utils/getFilterSummary.util';
import { quickControlStyles } from '../quickControl.stylex';
import { TableQuickField } from '../TableQuickField/TableQuickField.component';
import { useQuickDraft } from '../useQuickDraft.hook';
import { styles } from './TableQuickDates.stylex';
import {
  areDatesWhole,
  parseDatesText,
  readDatesText,
  toDatesFilter,
  toDatesText,
} from './utils/quickDates.util';

const DELETE_KEYS = new Set(['Backspace', 'Delete']);

export const TableQuickDates = ({ column, onWrite }: TableQuickDatesProps) => {
  const summaryId = useId();
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const { change, drop, filter, hold, isHeld, text, write } = useQuickDraft({
    columnKey: column.key,
    hasStepPerChange: true,
    onWrite,
    read: readDatesText,
    toFilter: toDatesFilter,
  });
  const dates = parseDatesText(text);
  const summary =
    readDatesText(filter) === ''
      ? getFilterSummary({ column, filter, locale, translations })
      : undefined;

  const take = ({ input, part }: TakeDateArgs) => {
    const next = { ...dates, [part]: input.value };
    const isTyping = input.validity.badInput || !areDatesWhole(next);
    const send = isTyping ? hold : change;

    send(toDatesText(next));
  };

  const settle = () => {
    if (isHeld === true) drop();
    else write(text);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    event.preventDefault();

    if (isHeld !== true) write(text);
  };

  const parts = [
    { label: translations.table.dateFrom(column.label), part: 'from' },
    { label: translations.table.dateTo(column.label), part: 'to' },
  ] as const;

  return (
    <TableQuickField
      customStylex={styles.field}
      summary={summary}
      summaryId={summaryId}
    >
      <div {...stylex.props(styles.dates)}>
        {parts.map(({ label, part }) => (
          <div key={part} {...stylex.props(styles.part)}>
            <TextInput
              aria-describedby={summary === undefined ? undefined : summaryId}
              autoComplete='off'
              customStylex={quickControlStyles.control}
              disabled={isPlaceholder}
              label={label}
              onBlur={settle}
              onInput={({ currentTarget }: InputEvent<HTMLInputElement>) => {
                take({ input: currentTarget, part });
              }}
              onKeyDown={handleKeyDown}
              onKeyUp={({
                currentTarget,
                key,
              }: KeyboardEvent<HTMLInputElement>) => {
                if (DELETE_KEYS.has(key) && currentTarget.value === '')
                  take({ input: currentTarget, part });
              }}
              type='date'
              value={dates[part]}
              {...PASSWORD_MANAGER_IGNORE_PROPS}
            />
          </div>
        ))}
      </div>
    </TableQuickField>
  );
};
