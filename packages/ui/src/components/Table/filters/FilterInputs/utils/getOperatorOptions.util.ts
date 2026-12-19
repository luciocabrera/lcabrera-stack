import type { TableColumnDataType } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';
import type { OperatorOption } from '#ui/types/filterOperators.types';

import {
  DATE_OPERATORS,
  EMPTY_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from '#ui/constants/filterOperators.constants';

type GetOperatorOptionsParams = {
  readonly dataType?: TableColumnDataType;
  readonly labels: OperatorLabels;
};

type OperatorLabels = Pick<
  Labels,
  'dateOperators' | 'emptyOperators' | 'numberOperators' | 'textOperators'
>;

type WithLabelsArgs<TOperator extends string> = {
  readonly labels: Readonly<Record<TOperator, string>>;
  readonly options: readonly OperatorOption<TOperator>[];
};

const withLabels = <TOperator extends string>({
  labels,
  options,
}: WithLabelsArgs<TOperator>) =>
  options.map(({ value }) => ({ label: labels[value], value }));

export const getOperatorOptions = ({
  dataType,
  labels,
}: GetOperatorOptionsParams) => {
  const emptyOptions = withLabels({
    labels: labels.emptyOperators,
    options: EMPTY_OPERATORS,
  });

  switch (dataType) {
    case 'currency':
    case 'number': {
      return [
        ...withLabels({
          labels: labels.numberOperators,
          options: NUMBER_OPERATORS,
        }),
        ...emptyOptions,
      ];
    }
    case 'date': {
      return [
        ...withLabels({
          labels: labels.dateOperators,
          options: DATE_OPERATORS,
        }),
        ...emptyOptions,
      ];
    }
    default: {
      return [
        ...withLabels({
          labels: labels.textOperators,
          options: TEXT_OPERATORS,
        }),
        ...emptyOptions,
      ];
    }
  }
};
