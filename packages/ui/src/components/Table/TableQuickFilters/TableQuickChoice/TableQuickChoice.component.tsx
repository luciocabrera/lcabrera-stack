import { useId } from 'react';

import { useAdoptEarlyInput } from '#ui/components/Form/fields/useAdoptEarlyInput.hook';
import { Select } from '#ui/components/Select';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickChoiceProps } from './TableQuickChoice.types';

import { useSetColumnFilter } from '../../contexts/TableConfig/columns/actions';
import { useGetColumnFilter } from '../../contexts/TableConfig/columns/selectors';
import { useGetTableLocale } from '../../contexts/TableConfig/meta/selectors';
import { useGetTableHasPlaceholderRows } from '../../contexts/TableData/data/selectors';
import { getFilterSummary } from '../../filters/utils/getFilterSummary.util';
import { getEarlyChange } from '../getEarlyChange.util';
import { quickControlStyles } from '../quickControl.stylex';
import { readControlValue } from '../readControlValue.util';
import { TableQuickField } from '../TableQuickField/TableQuickField.component';
import { getQuickChoices } from './utils/getQuickChoices.util';

export const TableQuickChoice = ({
  column,
  onWrite,
}: TableQuickChoiceProps) => {
  const selectId = useId();
  const summaryId = useId();
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const filter = useGetColumnFilter(column.key);
  const setColumnFilter = useSetColumnFilter<Record<string, unknown>>();
  const summary = getFilterSummary({ column, filter, locale, translations });
  const { held, options, selected, toFilter } = getQuickChoices({
    column,
    filter,
    summary,
    translations: translations.filters,
  });

  const choose = (option: string) => {
    onWrite();
    setColumnFilter({
      columnKey: column.key,
      filter: toFilter(option),
      searchStep: 'add',
    });
  };

  useAdoptEarlyInput({
    adopt: (control) => {
      const early = getEarlyChange({
        early: readControlValue(control),
        shown: selected,
      });

      if (early !== undefined) choose(early);
    },
    fieldId: selectId,
  });

  return (
    <TableQuickField
      summary={held}
      summaryId={summaryId}
      summaryStylex={accessibility.visuallyHidden}
    >
      <Select
        aria-describedby={held === undefined ? undefined : summaryId}
        customStylex={quickControlStyles.control}
        disabled={isPlaceholder}
        id={selectId}
        label={column.label}
        onChange={({ target }) => {
          choose(target.value);
        }}
        options={options}
        value={selected}
      />
    </TableQuickField>
  );
};
