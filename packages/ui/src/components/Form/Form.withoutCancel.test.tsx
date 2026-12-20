// @vitest-environment jsdom

import type { ComponentType } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly name: string };

const fields: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const CreateForm = () => (
  <Form<Values> fields={fields} mode='create' submitLabel='Send' />
);

const EditForm = () => (
  <Form<Values> fields={fields} mode='edit' submitLabel='Send' />
);

const LabelledForm = () => (
  <Form<Values>
    cancelLabel='Back to the website'
    fields={fields}
    mode='create'
    submitLabel='Send'
  />
);

const CancelableForm = () => (
  <Form<Values>
    cancelLabel='Back to the website'
    cancelTo='/'
    fields={fields}
    mode='create'
    submitLabel='Send'
  />
);

const renderChangedForm = (Component: ComponentType) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  render(<Stub />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ada' } });
};

const getButtonLabels = () =>
  [...document.querySelectorAll('button')].map((button) => button.textContent);

afterEach(cleanup);

describe('Form without cancelTo', () => {
  it.each([
    { Component: CreateForm, mode: 'create' },
    { Component: EditForm, mode: 'edit' },
  ])(
    'has one submit button and no discard dialog after a change in $mode mode',
    ({ Component }) => {
      renderChangedForm(Component);

      expect(getButtonLabels()).toEqual(['Send']);
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: 'Send' }).type,
      ).toBe('submit');
      expect(document.querySelector('dialog')).toBeNull();
    },
  );

  it('ignores cancelLabel', () => {
    renderChangedForm(LabelledForm);

    expect(getButtonLabels()).toEqual(['Send']);
  });
});

describe('Form with cancelTo', () => {
  it('puts cancelLabel on the Cancel button and has the discard dialog', () => {
    renderChangedForm(CancelableForm);

    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(['Send', 'Back to the website']);
    expect(document.querySelector('dialog')).not.toBeNull();
  });
});
