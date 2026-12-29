import type { TableColumn } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { readStaticOptionLabel } from '#ui/components/Table/TableBody/utils/readStaticOptionLabel.util';
import { formatCellText } from '#ui/components/Table/TableBodyCell/utils/formatCellText.util';
import { isFilterValid } from '#ui/components/Table/TableSettingsDrawer/FiltersSection/utils/isFilterValid.util';

type GetFilterSummaryArgs<TData> = {
  readonly column: Pick<
    TableColumn<TData>,
    'dataType' | 'filterOptionsDescriptor' | 'format'
  >;
  readonly filter: ColumnFilter | undefined;
  readonly locale?: string;
  readonly translations: Pick<
    Translations,
    | 'dateOperators'
    | 'emptyOperators'
    | 'filters'
    | 'numberOperators'
    | 'textOperators'
  >;
};

type ToConditionArgs = {
  readonly label: string;
  readonly operator: string;
  readonly rangeSeparator: string;
  readonly text: string;
  readonly text2?: string;
};

const toCondition = ({
  label,
  operator,
  rangeSeparator,
  text,
  text2,
}: ToConditionArgs) => {
  if (operator === 'between') return `${text} ${rangeSeparator} ${text2}`;

  return operator === 'equals' ? text : `${label} ${text}`;
};

export const getFilterSummary = <TData>({
  column,
  filter,
  locale,
  translations,
}: GetFilterSummaryArgs<TData>) => {
  if (!filter || !isFilterValid(filter)) return;

  const { dateOperators, emptyOperators, filters, numberOperators } =
    translations;
  const { textOperators } = translations;
  const { rangeSeparator } = filters;
  const { dataType, filterOptionsDescriptor: descriptor, format } = column;

  const toDayText = (value: string | undefined) =>
    formatCellText({ dataType: 'date', format, locale, value });
  const toNumberText = (value: number | undefined) =>
    formatCellText({
      dataType: dataType === 'currency' ? 'currency' : 'number',
      format,
      locale,
      value,
    });
  const toOptionText = (value: string) =>
    readStaticOptionLabel({ descriptor, value }) ?? value;

  switch (filter.type) {
    case 'boolean': {
      return filter.value ? filters.true : filters.false;
    }
    case 'date': {
      return toCondition({
        label: dateOperators[filter.operator],
        operator: filter.operator,
        rangeSeparator,
        text: toDayText(filter.value),
        text2: toDayText(filter.value2),
      });
    }
    case 'empty': {
      return emptyOperators[filter.operator];
    }
    case 'multiSelect':
    case 'select': {
      const { operator = 'equals', value } = filter;
      const { values = value === undefined ? [] : [value] } = filter;

      return toCondition({
        label: textOperators[operator],
        operator,
        rangeSeparator,
        text: values.map((option) => toOptionText(option)).join(', '),
      });
    }
    case 'number': {
      return toCondition({
        label: numberOperators[filter.operator],
        operator: filter.operator,
        rangeSeparator,
        text: toNumberText(filter.value),
        text2: toNumberText(filter.value2),
      });
    }
    default: {
      const text = filter.value.trim();
      const isOption =
        filter.operator === 'equals' || filter.operator === 'notEquals';

      return toCondition({
        label: textOperators[filter.operator],
        operator: filter.operator,
        rangeSeparator,
        text: isOption ? toOptionText(text) : text,
      });
    }
  }
};
