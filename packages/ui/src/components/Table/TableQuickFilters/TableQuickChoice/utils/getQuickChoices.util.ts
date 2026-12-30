import type { TableColumn } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { readStaticOptionLabel } from '#ui/components/Table/TableBody/utils/readStaticOptionLabel.util';

const ALL = 'all';
const HELD = 'held';

type GetQuickChoicesArgs = {
  readonly column: Pick<
    TableColumn<Record<string, unknown>>,
    'dataType' | 'filterOptionsDescriptor'
  >;
  readonly filter: ColumnFilter | undefined;
  readonly summary: string | undefined;
  readonly translations: Translations['filters'];
};

type QuickChoice = {
  readonly filter: ColumnFilter;
  readonly label: string;
  readonly value: string;
};

const readValues = (filter: ColumnFilter | undefined): readonly string[] => {
  switch (filter?.type) {
    case 'boolean': {
      return [String(filter.value)];
    }
    case 'multiSelect':
    case 'select': {
      const { operator, value } = filter;
      const { values = value === undefined ? [] : [value] } = filter;

      return operator === 'notEquals' ? [] : values;
    }
    case 'text': {
      return filter.operator === 'equals' ? [filter.value] : [];
    }
    default: {
      return [];
    }
  }
};

export const getQuickChoices = ({
  column: { dataType, filterOptionsDescriptor: descriptor },
  filter,
  summary,
  translations,
}: GetQuickChoicesArgs) => {
  const toLabel = (value: string) =>
    readStaticOptionLabel({ descriptor, value }) ?? value;
  const values = descriptor?.kind === 'static' ? descriptor.values : [];
  const choices: readonly QuickChoice[] =
    dataType === 'boolean'
      ? [
          {
            filter: { type: 'boolean', value: true },
            label: translations.true,
            value: 'true',
          },
          {
            filter: { type: 'boolean', value: false },
            label: translations.false,
            value: 'false',
          },
        ]
      : values.map((value) => ({
          filter: { operator: 'equals', type: 'select', values: [value] },
          label: toLabel(value),
          value,
        }));

  const [first = '', ...others] = readValues(filter);
  const hasSeveral = others[0] !== undefined;
  const position = hasSeveral
    ? -1
    : choices.findIndex(({ value }) => value === first);
  const isHeld = position === -1 && summary !== undefined;
  const chosen = position === -1 ? ALL : String(position);

  return {
    isHeld,
    options: [
      ...(isHeld
        ? [
            {
              label: hasSeveral
                ? `${toLabel(first)} +${others.length}`
                : summary,
              value: HELD,
            },
          ]
        : []),
      { label: translations.all, value: ALL },
      ...choices.map(({ label }, index) => ({ label, value: String(index) })),
    ],
    selected: isHeld ? HELD : chosen,
    toFilter: (option: string) => choices[Number(option)]?.filter,
  };
};
