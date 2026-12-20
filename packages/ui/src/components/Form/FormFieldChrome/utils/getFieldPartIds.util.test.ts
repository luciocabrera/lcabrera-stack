import { describe, expect, it } from 'vite-plus/test';

import { getFieldPartIds } from './getFieldPartIds.util';

describe('getFieldPartIds', () => {
  it('derives one id per part from the field id', () => {
    expect(getFieldPartIds('field')).toEqual({
      descriptionId: 'field-description',
      errorId: 'field-error',
      labelId: 'field-label',
    });
  });
});
