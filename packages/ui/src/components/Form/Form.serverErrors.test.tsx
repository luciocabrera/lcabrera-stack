// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { FieldErrors, FieldNode } from './Form.types';

import { formInputStyles } from './fields/formInput.stylex';
import { Form } from './Form.component';

type OtherValues = {
  readonly due: string;
  readonly price: number;
  readonly quantity: number;
};

type Values = { readonly notes: string; readonly title: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'title', label: 'Title', type: 'text' },
  { accessor: 'notes', label: 'Notes', type: 'textarea' },
];

const EditorPage = () => {
  const [serverErrors, setServerErrors] = useState<FieldErrors<Values>>();

  return (
    <>
      <Form<Values>
        fields={FIELDS}
        initialValues={{ notes: '', title: 'Draft' }}
        mode='edit'
        serverErrors={serverErrors}
      />
      <button
        onClick={() => {
          setServerErrors({ title: 'That title is taken' });
        }}
        type='button'
      >
        Refuse the save
      </button>
      <button
        onClick={() => {
          setServerErrors({});
        }}
        type='button'
      >
        Accept the save
      </button>
    </>
  );
};

const OtherFieldsPage = () => (
  <Form<OtherValues>
    fields={[
      { accessor: 'quantity', label: 'Quantity', type: 'number' },
      { accessor: 'price', label: 'Price', type: 'currency' },
      { accessor: 'due', label: 'Due', type: 'date' },
    ]}
    mode='create'
    serverErrors={{ due: 'Too late', price: 'Too low', quantity: 'Too many' }}
  />
);

const Stub = createRoutesStub([{ Component: EditorPage, path: '/' }]);
const OtherFieldsStub = createRoutesStub([
  { Component: OtherFieldsPage, path: '/' },
]);

const getTitle = () => screen.getByRole('textbox', { name: /^Title/ });
const getNotes = () => screen.getByRole('textbox', { name: /^Notes/ });

afterEach(cleanup);

describe('Form serverErrors passed outside a submit', () => {
  it('show at the field, marked invalid, and leave the focus where it was', () => {
    render(<Stub />);
    getNotes().focus();

    fireEvent.click(screen.getByRole('button', { name: 'Refuse the save' }));

    expect(screen.getByText('That title is taken')).toBeDefined();
    expect(getTitle().getAttribute('aria-invalid')).toBe('true');
    expect(
      hasStylexStyle({ element: getTitle(), style: formInputStyles.invalid }),
    ).toBe(true);
    expect(document.activeElement).toBe(getNotes());
  });

  it('are cleared by an empty object', () => {
    render(<Stub />);
    fireEvent.click(screen.getByRole('button', { name: 'Refuse the save' }));

    fireEvent.click(screen.getByRole('button', { name: 'Accept the save' }));

    expect(screen.queryByText('That title is taken')).toBeNull();
    expect(getTitle().getAttribute('aria-invalid')).toBeNull();
    expect(
      hasStylexStyle({ element: getTitle(), style: formInputStyles.invalid }),
    ).toBe(false);
  });
});

describe('Form number, currency and date fields with an error', () => {
  it.each(['Quantity', 'Price', 'Due'])(
    'draw the invalid border on %s',
    (label) => {
      render(<OtherFieldsStub />);

      expect(
        hasStylexStyle({
          element: screen.getByLabelText(label),
          style: formInputStyles.invalid,
        }),
      ).toBe(true);
    },
  );
});
