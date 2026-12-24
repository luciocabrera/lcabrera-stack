// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { FieldErrors, FieldNode, FormProps } from './Form.types';

import { Form } from './Form.component';

type ChangeHandler = NonNullable<FormProps<Values>['onValuesChange']>;

type Values = { readonly name: string; readonly topic: string };

const fields: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
  {
    accessor: 'topic',
    label: 'Topic',
    renderField: ({ onChange, value }) => (
      <button
        onClick={() => {
          onChange(value);
        }}
        type='button'
      >
        Keep the topic
      </button>
    ),
    type: 'custom',
  },
];

const first = vi.fn<ChangeHandler>();

const second = vi.fn<ChangeHandler>();

const Probe = () => {
  const [isSecond, setIsSecond] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors<Values>>();

  return (
    <>
      <button
        onClick={() => {
          setIsSecond(true);
        }}
        type='button'
      >
        Use the second handler
      </button>
      <button
        onClick={() => {
          setServerErrors({ name: 'Name is taken' });
        }}
        type='button'
      >
        Answer with an error
      </button>
      <Form<Values>
        fields={fields}
        initialValues={{ name: 'Ada', topic: 'maths' }}
        mode='create'
        onValuesChange={isSecond ? second : first}
        serverErrors={serverErrors}
      />
    </>
  );
};

const renderForm = () => {
  const Stub = createRoutesStub([{ Component: Probe, path: '/' }]);

  render(<Stub />);
};

const click = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name }));
};

const typeName = (value: string) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
    target: { value },
  });
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Form onValuesChange', () => {
  it('is called once per edit with every value and the edited accessor', () => {
    renderForm();
    typeName('Grace');

    expect(first).toHaveBeenCalledOnce();
    expect(first).toHaveBeenCalledWith({
      changedAccessor: 'name',
      values: { name: 'Grace', topic: 'maths' },
    });
  });

  it('is not called for an edit that keeps the value', () => {
    renderForm();
    click('Keep the topic');

    expect(first).not.toHaveBeenCalled();
  });

  it('is not called on mount or when serverErrors arrive', () => {
    renderForm();
    click('Answer with an error');

    expect(screen.getByText('Name is taken')).toBeTruthy();
    expect(first).not.toHaveBeenCalled();
  });

  it('calls the handler of the latest render', () => {
    renderForm();
    click('Use the second handler');
    typeName('Grace');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });
});
