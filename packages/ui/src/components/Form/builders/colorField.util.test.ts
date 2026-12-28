import { describe, expect, it } from 'vite-plus/test';

import { colorField } from './colorField.util';

type TestValues = {
  readonly color: string;
};

const options = [{ description: 'Used', label: 'Green', value: '#2f855a' }];

describe('colorField', () => {
  it('builds a colour field from a palette', () => {
    expect(
      colorField<TestValues>({ accessor: 'color', label: 'Color', options }),
    ).toStrictEqual({
      accessor: 'color',
      label: 'Color',
      options,
      type: 'color',
    });
  });

  it('builds a required one with another colour and a preview text', () => {
    expect(
      colorField<TestValues>({
        accessor: 'color',
        description: 'Pick one.',
        hasCustomColor: true,
        label: 'Color',
        options,
        previewText: 'Robin',
        required: true,
      }),
    ).toStrictEqual({
      accessor: 'color',
      clientValidation: { required: true },
      description: 'Pick one.',
      hasCustomColor: true,
      label: 'Color',
      options,
      previewText: 'Robin',
      type: 'color',
    });
  });
});
