import type { ChangeEvent } from 'react';

import { useId, useState } from 'react';

import { Select } from '#ui/components/Select';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickChoiceProps } from './TableQuickChoice.types';

import { useSetColumnFilter } from '../../contexts/TableConfig/columns/actions';
import { useGetColumnFilter } from '../../contexts/TableConfig/columns/selectors';
import { useGetTableLocale } from '../../contexts/TableConfig/meta/selectors';
import { useGetTableHasPlaceholderRows } from '../../contexts/TableData/data/selectors';
import { getFilterSummary } from '../../filters/utils/getFilterSummary.util';
import { quickControlStyles } from '../quickControl.stylex';
import { TableQuickField } from '../TableQuickField/TableQuickField.component';
import { getQuickChoices } from './utils/getQuickChoices.util';

export const TableQuickChoice = ({ column }: TableQuickChoiceProps) => {
  const summaryId = useId();
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const filter = useGetColumnFilter(column.key);
  const setColumnFilter = useSetColumnFilter<Record<string, unknown>>();
  const [hasWritten, setHasWritten] = useState(false);
  const summary = getFilterSummary({ column, filter, locale, translations });
  const { held, options, selected, toFilter } = getQuickChoices({
    column,
    filter,
    summary,
    translations: translations.filters,
  });

  const handleChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    setHasWritten(true);
    setColumnFilter({
      columnKey: column.key,
      filter: toFilter(target.value),
      searchStep: 'add',
    });
  };

  return (
    <TableQuickField
      hasWritten={hasWritten}
      summary={held}
      summaryId={summaryId}
      summaryStylex={accessibility.visuallyHidden}
    >
      <Select
        aria-describedby={held === undefined ? undefined : summaryId}
        customStylex={quickControlStyles.control}
        disabled={isPlaceholder}
        label={column.label}
        onChange={handleChange}
        options={options}
        value={selected}
      />
    </TableQuickField>
  );
};
