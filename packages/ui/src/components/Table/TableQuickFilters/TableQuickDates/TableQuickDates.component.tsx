import type { ChangeEvent, FocusEvent, KeyboardEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickDatesProps } from './TableQuickDates.types';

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

export const TableQuickDates = ({ column }: TableQuickDatesProps) => {
  const summaryId = useId();
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const { change, drop, filter, hasWritten, hold, text, write } = useQuickDraft(
    {
      columnKey: column.key,
      hasStepPerChange: true,
      read: readDatesText,
      toFilter: toDatesFilter,
    },
  );
  const dates = parseDatesText(text);
  const isWhole = areDatesWhole(dates);
  const summary =
    readDatesText(filter) === ''
      ? getFilterSummary({ column, filter, locale, translations })
      : undefined;

  const handleBlur = ({ target }: FocusEvent<HTMLInputElement>) => {
    if (!isWhole || target.validity.badInput) drop();
    else write(text);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;

    event.preventDefault();

    if (isWhole && !event.currentTarget.validity.badInput) write(text);
  };

  const parts = [
    { label: translations.table.dateFrom(column.label), part: 'from' },
    { label: translations.table.dateTo(column.label), part: 'to' },
  ] as const;

  return (
    <TableQuickField
      customStylex={styles.field}
      hasWritten={hasWritten}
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
              onBlur={handleBlur}
              onChange={({ target }: ChangeEvent<HTMLInputElement>) => {
                const next = { ...dates, [part]: target.value };
                const isTyping =
                  target.validity.badInput || !areDatesWhole(next);
                const send = isTyping ? hold : change;

                send(toDatesText(next));
              }}
              onKeyDown={handleKeyDown}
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
