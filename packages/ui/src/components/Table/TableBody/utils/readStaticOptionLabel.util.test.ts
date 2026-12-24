import { describe, expect, it } from 'vite-plus/test';

import type { FilterOptionsDescriptor } from '#ui/components/Table/Table.types';

import { readStaticOptionLabel } from './readStaticOptionLabel.util';

const LABELLED: FilterOptionsDescriptor = {
  kind: 'static',
  labels: { '2': 'Two', no_show: 'No show' },
  values: ['no_show', 'confirmed', '2'],
};

const UNLABELLED: readonly {
  readonly case: string;
  readonly descriptor: FilterOptionsDescriptor | undefined;
}[] = [
  { case: 'no descriptor', descriptor: undefined },
  {
    case: 'static options without labels',
    descriptor: { kind: 'static', values: ['no_show'] },
  },
  {
    case: 'options the server loads',
    descriptor: {
      kind: 'distinct',
      params: { columnName: 'status', tableName: 'bookings' },
      transport: 'loader',
    },
  },
];

describe('readStaticOptionLabel', () => {
  it('reads the label of a string value', () => {
    expect(
      readStaticOptionLabel({ descriptor: LABELLED, value: 'no_show' }),
    ).toBe('No show');
  });

  it('reads the label of a numeric value by its string form', () => {
    expect(readStaticOptionLabel({ descriptor: LABELLED, value: 2 })).toBe(
      'Two',
    );
  });

  it.each([
    { case: 'a value with no label', value: 'confirmed' },
    { case: 'an inherited property name', value: 'toString' },
    { case: 'an empty group', value: null },
    { case: 'a value that is neither text nor a number', value: true },
    { case: 'a list whose string form names an option', value: ['no_show'] },
  ])('answers nothing for $case', ({ value }) => {
    expect(
      readStaticOptionLabel({ descriptor: LABELLED, value }),
    ).toBeUndefined();
  });

  it.each(UNLABELLED)('answers nothing for $case', ({ descriptor }) => {
    expect(
      readStaticOptionLabel({ descriptor, value: 'no_show' }),
    ).toBeUndefined();
  });
});
