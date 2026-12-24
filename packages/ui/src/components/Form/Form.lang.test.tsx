// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Values = {
  readonly note: string;
  readonly summary: string;
  readonly title: string;
};

const fields: readonly FieldNode<Values>[] = [
  {
    accessor: 'title',
    clientValidation: { maxLength: 80 },
    label: 'Title',
    lang: 'es',
    type: 'text',
  },
  {
    accessor: 'summary',
    clientValidation: { maxLength: 400 },
    label: 'Summary',
    lang: 'es',
    type: 'textarea',
  },
  { accessor: 'note', label: 'Note', type: 'text' },
];

const initialValues = {
  note: 'Seen',
  summary: 'Una historia corta',
  title: 'Hola',
};

const EditForm = () => (
  <Form<Values> fields={fields} initialValues={initialValues} mode='edit' />
);

const ViewForm = () => (
  <Form<Values> fields={fields} initialValues={initialValues} mode='view' />
);

const renderForm = (Component: () => React.ReactNode) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  render(<Stub />);
};

const getControl = (name: string) =>
  screen.getByRole<HTMLInputElement | HTMLTextAreaElement>('textbox', { name });

afterEach(cleanup);

describe('a Form text field with lang', () => {
  it('puts lang on the input and the textarea, and none on a field without it', () => {
    renderForm(EditForm);

    expect(getControl('Title').lang).toBe('es');
    expect(getControl('Summary').lang).toBe('es');
    expect(getControl('Note').hasAttribute('lang')).toBe(false);
  });

  it('puts lang on the value shown in view mode', () => {
    renderForm(ViewForm);

    expect(screen.getByText('Hola').getAttribute('lang')).toBe('es');
    expect(screen.getByText('Una historia corta').getAttribute('lang')).toBe(
      'es',
    );
    expect(screen.getByText('Seen').hasAttribute('lang')).toBe(false);
  });
});

describe('a Form text field with clientValidation.maxLength', () => {
  it('gives the input and the textarea that native maxLength', () => {
    renderForm(EditForm);

    expect(getControl('Title').maxLength).toBe(80);
    expect(getControl('Summary').maxLength).toBe(400);
  });
});
