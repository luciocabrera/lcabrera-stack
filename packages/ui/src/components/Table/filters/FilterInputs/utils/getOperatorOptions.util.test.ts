import { describe, expect, it } from 'vite-plus/test';

import type { TableColumnDataType } from '#ui/components/Table/Table.types';

import {
  DATE_OPERATORS,
  EMPTY_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from '#ui/constants/filterOperators.constants';
import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { getOperatorOptions } from './getOperatorOptions.util';

describe('getOperatorOptions', () => {
  it('offers the number operators for number and currency columns', () => {
    for (const dataType of ['currency', 'number'] as const) {
      expect(
        getOperatorOptions({ dataType, translations: DEFAULT_TRANSLATIONS }),
      ).toStrictEqual([...NUMBER_OPERATORS, ...EMPTY_OPERATORS]);
    }
  });

  it('offers the date operators for date columns', () => {
    expect(
      getOperatorOptions({
        dataType: 'date',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toStrictEqual([...DATE_OPERATORS, ...EMPTY_OPERATORS]);
  });

  it('offers the inclusive date operators with their English labels', () => {
    expect(
      getOperatorOptions({
        dataType: 'date',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toEqual(
      expect.arrayContaining([
        { label: 'On or after', value: 'onOrAfter' },
        { label: 'On or before', value: 'onOrBefore' },
      ]),
    );
  });

  it('labels the inclusive date operators with the texts it is given', () => {
    const options = getOperatorOptions({
      dataType: 'date',
      translations: {
        ...DEFAULT_TRANSLATIONS,
        dateOperators: {
          ...DEFAULT_TRANSLATIONS.dateOperators,
          onOrAfter: 'Desde',
          onOrBefore: 'Hasta',
        },
      },
    });

    expect(
      options.filter(({ value }) => value.startsWith('onOr')),
    ).toStrictEqual([
      { label: 'Desde', value: 'onOrAfter' },
      { label: 'Hasta', value: 'onOrBefore' },
    ]);
  });

  it('falls back to the text operators for everything else', () => {
    const fallbackTypes: readonly (TableColumnDataType | undefined)[] = [
      'boolean',
      'string',
      undefined,
    ];

    for (const dataType of fallbackTypes) {
      expect(
        getOperatorOptions({ dataType, translations: DEFAULT_TRANSLATIONS }),
      ).toStrictEqual([...TEXT_OPERATORS, ...EMPTY_OPERATORS]);
    }
  });

  it('offers the empty operators for every operator family', () => {
    const dataTypes: readonly (TableColumnDataType | undefined)[] = [
      'currency',
      'date',
      'number',
      'string',
      undefined,
    ];

    for (const dataType of dataTypes) {
      const values = getOperatorOptions({
        dataType,
        translations: DEFAULT_TRANSLATIONS,
      }).map((op) => op.value);

      expect(values).toContain('isEmpty');
      expect(values).toContain('isNotEmpty');
    }
  });
});
