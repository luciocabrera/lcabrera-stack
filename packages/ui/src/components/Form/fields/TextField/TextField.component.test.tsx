// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { TextFieldDef } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';

import { TextField } from './TextField.component';

type Values = { readonly email: string };

const renderTextField = (
  overrides: Partial<Pick<TextFieldDef<Values>, 'autoComplete' | 'type'>>,
) => {
  const field: TextFieldDef<Values> = {
    accessor: 'email',
    label: 'Email',
    type: 'email',
    ...overrides,
  };

  render(
    <FormProvider<Values> cancelTo='/' fields={[field]} mode='create'>
      <TextField<Values> field={field} />
    </FormProvider>,
  );

  return screen.getByRole('textbox');
};

afterEach(cleanup);

describe('TextField', () => {
  it('asks password managers not to fill the input by default', () => {
    const input = renderTextField({});

    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
    expect(input.dataset.lpignore).toBe('true');
    expect(input.dataset.bwignore).toBe('true');
  });

  it('lets browsers and password managers fill a field that names its autoComplete', () => {
    const input = renderTextField({ autoComplete: 'username' });

    expect(input.getAttribute('autocomplete')).toBe('username');
    expect(Object.keys(input.dataset)).toEqual([]);
  });

  it('passes autoComplete to a textarea and leaves it out by default', () => {
    expect(
      renderTextField({ type: 'textarea' }).hasAttribute('autocomplete'),
    ).toBe(false);

    cleanup();

    expect(
      renderTextField({
        autoComplete: 'street-address',
        type: 'textarea',
      }).getAttribute('autocomplete'),
    ).toBe('street-address');
  });
});
