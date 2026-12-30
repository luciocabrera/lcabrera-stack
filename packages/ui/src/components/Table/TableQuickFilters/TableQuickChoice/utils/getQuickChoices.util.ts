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

  const applied = readValues(filter);
  const [first, second] = applied;
  const position =
    second === undefined
      ? choices.findIndex(({ value }) => value === first)
      : -1;
  const chosen = choices[position] === undefined ? ALL : String(position);
  const held = chosen === ALL ? summary : undefined;
  const heldLabel =
    second === undefined
      ? held
      : [
          ...applied.slice(0, 1).map((value) => toLabel(value)),
          `+${applied.length - 1}`,
        ].join(' ');

  return {
    held,
    options: [
      ...(heldLabel === undefined ? [] : [{ label: heldLabel, value: HELD }]),
      { label: translations.all, value: ALL },
      ...choices.map(({ label }, index) => ({ label, value: String(index) })),
    ],
    selected: heldLabel === undefined ? chosen : HELD,
    toFilter: (option: string) => choices[Number(option)]?.filter,
  };
};
