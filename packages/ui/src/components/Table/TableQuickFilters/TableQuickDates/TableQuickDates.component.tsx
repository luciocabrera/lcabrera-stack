import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type {
  TableQuickDatesProps,
  TakeDateArgs,
} from './TableQuickDates.types';

import { useGetTableLocale } from '../../contexts/TableConfig/meta/selectors';
import { useGetTableHasPlaceholderRows } from '../../contexts/TableData/data/selectors';
import { getFilterSummary } from '../../filters/utils/getFilterSummary.util';
import { hasReversedDates } from '../../filters/utils/hasReversedDates.util';
import { TableQuickField } from '../TableQuickField/TableQuickField.component';
import { useQuickDraft } from '../useQuickDraft.hook';
import { styles } from './TableQuickDates.stylex';
import { TableQuickDay } from './TableQuickDay/TableQuickDay.component';
import { areDatesWhole } from './utils/areDatesWhole.util';
import { parseDatesText } from './utils/parseDatesText.util';
import { readDatesText } from './utils/readDatesText.util';
import { readEarlyDates } from './utils/readEarlyDates.util';
import { toDatesFilter } from './utils/toDatesFilter.util';
import { toDatesText } from './utils/toDatesText.util';

export const TableQuickDates = ({ column, onWrite }: TableQuickDatesProps) => {
  const datesId = useId();
  const summaryId = useId();
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const { change, drop, filter, hold, isHeld, text, write } = useQuickDraft({
    columnKey: column.key,
    controlId: datesId,
    hasStepPerChange: true,
    onWrite,
    read: readDatesText,
    readEarly: readEarlyDates,
    toFilter: toDatesFilter,
  });
  const appliedText = readDatesText(filter);
  const appliedDates = parseDatesText(appliedText);
  const dates = parseDatesText(text);
  const summary =
    appliedText === ''
      ? getFilterSummary({ column, filter, locale, translations })
      : undefined;
  const isReversed = hasReversedDates(filter);
  const isDescribed = isReversed || summary !== undefined;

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
      <div id={datesId} {...stylex.props(styles.dates)}>
        {parts.map(({ label, part }) => (
          <div key={part} {...stylex.props(styles.part)}>
            <TableQuickDay
              appliedDay={appliedDates[part]}
              day={dates[part]}
              descriptionId={isDescribed ? summaryId : undefined}
              isDisabled={isPlaceholder}
              isHeld={isHeld === true}
              isInvalid={isReversed}
              label={label}
              onSettle={settle}
              onTake={(input) => {
                take({ input, part });
              }}
            />
          </div>
        ))}
      </div>
      {isReversed && (
        <span id={summaryId} {...stylex.props(accessibility.visuallyHidden)}>
          {translations.table.datesReversed}
        </span>
      )}
    </TableQuickField>
  );
};
