// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Values = {
  readonly code: string;
  readonly digits: string;
  readonly name: string;
  readonly phone: string;
};

const phoneFields: readonly FieldNode<Values>[] = [
  { accessor: 'phone', autoComplete: 'tel', label: 'Phone', type: 'tel' },
];

const inputModeFields: readonly FieldNode<Values>[] = [
  { accessor: 'code', inputMode: 'numeric', label: 'Code', type: 'text' },
  {
    accessor: 'digits',
    inputMode: 'numeric',
    label: 'Digits',
    type: 'textarea',
  },
  { accessor: 'name', label: 'Name', type: 'text' },
];

const initialValues = {
  code: '004217',
  digits: '12',
  name: 'Ana',
  phone: '+34 600 00 00 00',
};

const EditPhoneForm = () => (
  <Form<Values>
    fields={phoneFields}
    initialValues={initialValues}
    mode='edit'
  />
);

const ViewPhoneForm = () => (
  <Form<Values>
    fields={phoneFields}
    initialValues={initialValues}
    mode='view'
  />
);

const EditInputModeForm = () => (
  <Form<Values>
    fields={inputModeFields}
    initialValues={initialValues}
    mode='edit'
  />
);

const renderForm = (Component: () => React.ReactNode) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  render(<Stub />);
};

const getControl = (name: string) =>
  screen.getByRole<HTMLInputElement>('textbox', { name });

afterEach(cleanup);

describe('a Form field of type tel', () => {
  it('renders a tel input that keeps its autoComplete and its value', () => {
    renderForm(EditPhoneForm);

    const input = getControl('Phone');

    expect(input.tagName).toBe('INPUT');
    expect(input.getAttribute('type')).toBe('tel');
    expect(input.getAttribute('autocomplete')).toBe('tel');
    expect(input.hasAttribute('inputmode')).toBe(false);
    expect(input.value).toBe('+34 600 00 00 00');
  });

  it('shows the number as it was typed in view mode', () => {
    renderForm(ViewPhoneForm);

    expect(screen.getByText('+34 600 00 00 00')).toBeTruthy();
  });
});

describe('a Form text field with inputMode', () => {
  it('puts inputMode on the input and the textarea', () => {
    renderForm(EditInputModeForm);

    expect(getControl('Code').getAttribute('inputmode')).toBe('numeric');
    expect(getControl('Digits').getAttribute('inputmode')).toBe('numeric');
  });

  it('leaves inputMode off a field without it', () => {
    renderForm(EditInputModeForm);

    expect(getControl('Name').hasAttribute('inputmode')).toBe(false);
  });
});
