// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  FieldErrors,
  FieldNode,
  FormHandle,
  FormProps,
} from './Form.types';

import { Form } from './Form.component';

type ChangeHandler = NonNullable<FormProps<Values>['onValuesChange']>;

type Values = {
  readonly age: number;
  readonly isActive: boolean;
  readonly name: string;
};

const fields: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
  { accessor: 'age', label: 'Age', type: 'number' },
  { accessor: 'isActive', label: 'Active', type: 'boolean' },
];

const onValuesChange = vi.fn<ChangeHandler>();

const Probe = () => {
  const handle = useRef<FormHandle<Values>>(null);
  const [serverErrors, setServerErrors] = useState<FieldErrors<Values>>({
    age: 'Age is wrong',
    name: 'Name is taken',
  });

  return (
    <>
      <button
        onClick={() => {
          setServerErrors({ name: 'Name is still taken' });
        }}
        type='button'
      >
        Answer with an error
      </button>
      <button
        onClick={() => {
          handle.current?.setValues({ age: 36, isActive: true, name: 'Grace' });
        }}
        type='button'
      >
        Restore
      </button>
      <button
        onClick={() => {
          handle.current?.setValues({ name: 'Grace' });
        }}
        type='button'
      >
        Restore the name
      </button>
      <button
        onClick={() => {
          handle.current?.reset({ age: 50, name: 'Linus' });
        }}
        type='button'
      >
        Take theirs
      </button>
      <button
        onClick={() => {
          handle.current?.reset();
        }}
        type='button'
      >
        Discard
      </button>
      <Form<Values>
        fields={fields}
        initialValues={{ age: 30, isActive: false, name: 'Ada' }}
        mode='edit'
        onValuesChange={onValuesChange}
        ref={handle}
        serverErrors={serverErrors}
        submitLabel='Save'
      />
    </>
  );
};

const renderForm = () => {
  const Stub = createRoutesStub([{ Component: Probe, path: '/' }]);

  render(<Stub />);
};

const click = (name: string) => {
  const button = screen.getByRole('button', { name });

  button.focus();
  fireEvent.click(button);
};

const getText = (name: string) =>
  screen.getByRole<HTMLInputElement>('textbox', { name }).value;

const isActive = () =>
  screen.getByRole<HTMLInputElement>('checkbox', { name: 'Active' }).checked;

const canSave = () =>
  !screen.getByRole<HTMLButtonElement>('button', { name: 'Save' }).disabled;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Form ref', () => {
  it('setValues shows the values and leaves the form dirty', () => {
    renderForm();

    expect(canSave()).toBe(false);

    click('Restore');

    expect(getText('Name')).toBe('Grace');
    expect(getText('Age')).toBe('36');
    expect(isActive()).toBe(true);
    expect(canSave()).toBe(true);
  });

  it('reset with values shows them and leaves the form clean', () => {
    renderForm();
    click('Take theirs');

    expect(getText('Name')).toBe('Linus');
    expect(getText('Age')).toBe('50');
    expect(isActive()).toBe(false);
    expect(canSave()).toBe(false);
  });

  it('reset without values goes back to the baseline', () => {
    renderForm();
    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
      target: { value: 'Grace' },
    });

    expect(canSave()).toBe(true);

    click('Discard');

    expect(getText('Name')).toBe('Ada');
    expect(canSave()).toBe(false);
  });

  it('setValues drops the errors of the fields it sets and keeps the others', () => {
    renderForm();
    click('Restore the name');

    expect(screen.queryByText('Name is taken')).toBeNull();
    expect(screen.getByText('Age is wrong')).toBeTruthy();
  });

  it('reset drops every error', () => {
    renderForm();
    click('Take theirs');

    expect(screen.queryByText('Name is taken')).toBeNull();
    expect(screen.queryByText('Age is wrong')).toBeNull();
  });

  it('setValues leaves the focus where it was, with an error still shown', () => {
    renderForm();
    click('Restore the name');

    expect(screen.getByText('Age is wrong')).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Restore the name' }),
    );
  });

  it('reset leaves the focus where it was when serverErrors arrive later', () => {
    renderForm();
    click('Take theirs');
    click('Answer with an error');

    expect(screen.getByText('Name is still taken')).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Answer with an error' }),
    );
  });

  it('calls onValuesChange for neither method', () => {
    renderForm();
    click('Restore');
    click('Take theirs');
    click('Discard');

    expect(onValuesChange).not.toHaveBeenCalled();
  });
});
