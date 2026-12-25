import type {
  DateOperatorType,
  EmptyOperatorType,
  NumberOperatorType,
  OperatorOption,
  TextOperatorType,
} from '#ui/types/filterOperators.types';

export const OPERATOR_TO_SHORT: Record<string, string> = {
  after: 'af',
  before: 'bf',
  between: 'bw',
  contains: 'ct',
  endsWith: 'ew',
  equals: 'eq',
  greaterThan: 'gt',
  greaterThanOrEqual: 'gte',
  isEmpty: 'ie',
  isNotEmpty: 'nie',
  lessThan: 'lt',
  lessThanOrEqual: 'lte',
  notContains: 'nct',
  notEquals: 'neq',
  onOrAfter: 'oa',
  onOrBefore: 'ob',
  startsWith: 'sw',
};

export const SHORT_TO_OPERATOR = new Map([
  ['af', 'after'],
  ['bf', 'before'],
  ['bw', 'between'],
  ['ct', 'contains'],
  ['eq', 'equals'],
  ['ew', 'endsWith'],
  ['gt', 'greaterThan'],
  ['gte', 'greaterThanOrEqual'],
  ['ie', 'isEmpty'],
  ['lt', 'lessThan'],
  ['lte', 'lessThanOrEqual'],
  ['nct', 'notContains'],
  ['neq', 'notEquals'],
  ['nie', 'isNotEmpty'],
  ['oa', 'onOrAfter'],
  ['ob', 'onOrBefore'],
  ['sw', 'startsWith'],
]);

export const KNOWN_OPERATOR_SHORT_CODES = new Set(SHORT_TO_OPERATOR.keys());
export const DATE_OPERATOR_SHORT_CODES = new Set([
  'af',
  'bf',
  'bw',
  'eq',
  'oa',
  'ob',
]);
export const NUMBER_OPERATOR_SHORT_CODES = new Set([
  'bw',
  'eq',
  'gt',
  'gte',
  'lt',
  'lte',
  'neq',
]);
export const TEXT_OPERATOR_SHORT_CODES = new Set([
  'ct',
  'eq',
  'ew',
  'nct',
  'neq',
  'sw',
]);

export const DATE_OPERATORS: OperatorOption<DateOperatorType>[] = [
  { label: 'After', value: 'after' },
  { label: 'Before', value: 'before' },
  { label: 'Between', value: 'between' },
  { label: 'Equals', value: 'equals' },
  { label: 'On or after', value: 'onOrAfter' },
  { label: 'On or before', value: 'onOrBefore' },
];

export const NUMBER_OPERATORS: OperatorOption<NumberOperatorType>[] = [
  { label: 'Between', value: 'between' },
  { label: 'Equals', value: 'equals' },
  { label: 'Greater than', value: 'greaterThan' },
  { label: 'Greater than or equal', value: 'greaterThanOrEqual' },
  { label: 'Less than', value: 'lessThan' },
  { label: 'Less than or equal', value: 'lessThanOrEqual' },
  { label: 'Not equals', value: 'notEquals' },
];

export const TEXT_OPERATORS: OperatorOption<TextOperatorType>[] = [
  { label: 'Contains', value: 'contains' },
  { label: 'Does not contain', value: 'notContains' },
  { label: 'Does not equal', value: 'notEquals' },
  { label: 'Ends with', value: 'endsWith' },
  { label: 'Equals', value: 'equals' },
  { label: 'Starts with', value: 'startsWith' },
];

export const EMPTY_OPERATORS: OperatorOption<EmptyOperatorType>[] = [
  { label: 'Is empty', value: 'isEmpty' },
  { label: 'Is not empty', value: 'isNotEmpty' },
];
