// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TextFieldDef } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { Textarea } from '#ui/components/Textarea';

import { TextField } from './TextField.component';

vi.mock('#ui/components/Textarea', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('#ui/components/Textarea')>();

  return { Textarea: vi.fn(actual.Textarea) };
});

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

afterEach(() => {
  cleanup();
  vi.mocked(Textarea).mockClear();
});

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

  it('renders a textarea field through the public Textarea, named and labelled by the form', () => {
    const textarea = renderTextField({ type: 'textarea' });

    expect(vi.mocked(Textarea)).toHaveBeenCalled();
    expect(vi.mocked(Textarea).mock.lastCall?.[0]).toMatchObject({
      id: textarea.id,
      name: 'email',
      value: '',
    });
    expect([textarea.tagName, screen.getByLabelText('Email')]).toStrictEqual([
      'TEXTAREA',
      textarea,
    ]);
  });

  it('renders no Textarea for a single-line field', () => {
    renderTextField({});

    expect(vi.mocked(Textarea)).not.toHaveBeenCalled();
  });
});
