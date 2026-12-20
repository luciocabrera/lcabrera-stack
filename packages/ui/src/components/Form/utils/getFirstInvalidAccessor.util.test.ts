import { describe, expect, it } from 'vite-plus/test';

import type { LeafFieldDef } from '#ui/components/Form/Form.types';

import { getFirstInvalidAccessor } from './getFirstInvalidAccessor.util';

type Values = { readonly email: string; readonly name: string };

const leafFields: readonly LeafFieldDef<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
  { accessor: 'email', label: 'Email', type: 'email' },
];

describe('getFirstInvalidAccessor', () => {
  it('follows the order of the fields, not the order of the errors', () => {
    expect(
      getFirstInvalidAccessor<Values>({
        errors: { email: 'Taken', name: 'Missing' },
        leafFields,
      }),
    ).toBe('name');
  });

  it.each([undefined, ''])('skips a field whose error is %j', (name) => {
    expect(
      getFirstInvalidAccessor<Values>({
        errors: { email: 'Taken', name },
        leafFields,
      }),
    ).toBe('email');
  });

  it('finds nothing without an error on a field of the form', () => {
    const errors = { form: 'Failed' } as object;

    expect(
      getFirstInvalidAccessor<Values>({ errors, leafFields }),
    ).toBeUndefined();
  });
});
