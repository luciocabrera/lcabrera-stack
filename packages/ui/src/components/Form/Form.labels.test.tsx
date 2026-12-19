// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { LabelsProvider } from '#ui/contexts/LabelsContext';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly name: string };

const fields: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const spanish = { form: { cancel: 'Cancelar', submit: 'Guardar' } };

const BilingualForm = () => {
  const [isSpanish, setIsSpanish] = useState(false);

  return (
    <LabelsProvider labels={isSpanish ? spanish : undefined}>
      <button
        onClick={() => {
          setIsSpanish(true);
        }}
        type='button'
      >
        Español
      </button>
      <Form<Values> cancelTo='/list' fields={fields} mode='create' />
    </LabelsProvider>
  );
};

const dialogMocksRef = { current: { restore: () => {} } };

beforeEach(() => {
  dialogMocksRef.current = mockDialogElement(false);
});

afterEach(() => {
  dialogMocksRef.current.restore();
  cleanup();
});

describe('Form labels', () => {
  it('follows a language change and keeps what was typed', () => {
    const Stub = createRoutesStub([{ Component: BilingualForm, path: '/' }]);
    render(<Stub />);

    expect(screen.getByText('Accept')).toBeDefined();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ana' } });

    fireEvent.click(screen.getByText('Español'));

    expect(screen.getByText('Guardar')).toBeDefined();
    expect(screen.getByText('Cancelar')).toBeDefined();
    expect(screen.queryByText('Accept')).toBeNull();
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('Ana');
  });
});
