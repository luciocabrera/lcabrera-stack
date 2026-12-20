import type { TableColumnDataType } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';
import type { OperatorOption } from '#ui/types/filterOperators.types';

import {
  DATE_OPERATORS,
  EMPTY_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from '#ui/constants/filterOperators.constants';

type GetOperatorOptionsParams = {
  readonly dataType?: TableColumnDataType;
  readonly translations: OperatorLabels;
};

type OperatorLabels = Pick<
  Translations,
  'dateOperators' | 'emptyOperators' | 'numberOperators' | 'textOperators'
>;

type WithLabelsArgs<TOperator extends string> = {
  readonly options: readonly OperatorOption<TOperator>[];
  readonly translations: Readonly<Record<TOperator, string>>;
};

const withLabels = <TOperator extends string>({
  options,
  translations,
}: WithLabelsArgs<TOperator>) =>
  options.map(({ value }) => ({ label: translations[value], value }));

export const getOperatorOptions = ({
  dataType,
  translations,
}: GetOperatorOptionsParams) => {
  const emptyOptions = withLabels({
    options: EMPTY_OPERATORS,
    translations: translations.emptyOperators,
  });

  switch (dataType) {
    case 'currency':
    case 'number': {
      return [
        ...withLabels({
          options: NUMBER_OPERATORS,
          translations: translations.numberOperators,
        }),
        ...emptyOptions,
      ];
    }
    case 'date': {
      return [
        ...withLabels({
          options: DATE_OPERATORS,
          translations: translations.dateOperators,
        }),
        ...emptyOptions,
      ];
    }
    default: {
      return [
        ...withLabels({
          options: TEXT_OPERATORS,
          translations: translations.textOperators,
        }),
        ...emptyOptions,
      ];
    }
  }
};
