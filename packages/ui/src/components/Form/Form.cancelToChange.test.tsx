// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type FormState = {
  readonly cancelTo?: string;
  readonly hasSubmit?: boolean;
};

type HostProps = Record<'after' | 'before', FormState>;

type Values = { readonly name: string };

const fields: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const Host = ({ after, before }: HostProps) => {
  const [isChanged, setIsChanged] = useState(false);

  return (
    <>
      <Form<Values>
        {...(isChanged ? after : before)}
        fields={fields}
        mode='edit'
      />
      <button
        onClick={() => {
          setIsChanged(true);
        }}
        type='button'
      >
        Change
      </button>
    </>
  );
};

const renderHost = (props: HostProps) => {
  const router = createMemoryRouter([
    { element: <Host {...props} />, path: '/' },
    { element: null, path: '*' },
  ]);

  render(<RouterProvider router={router} />);

  return router;
};

const change = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Change' }));
};

const getFormButtons = () =>
  screen
    .queryAllByRole('button')
    .map((button) => button.textContent)
    .filter((label) => label !== 'Change');

afterEach(cleanup);

describe('Form whose cancelTo changes after it has mounted', () => {
  it('takes the Cancel button away, and leaves no footer without Submit', () => {
    renderHost({
      after: { hasSubmit: false },
      before: { cancelTo: '/list' },
    });
    expect(getFormButtons()).toEqual(['Accept', 'Cancel']);

    change();

    expect(getFormButtons()).toEqual([]);
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('adds the Cancel button', () => {
    renderHost({ after: { cancelTo: '/list' }, before: {} });
    expect(getFormButtons()).toEqual(['Accept']);

    change();

    expect(getFormButtons()).toEqual(['Accept', 'Cancel']);
  });

  it('goes to the new path', async () => {
    const router = renderHost({
      after: { cancelTo: '/new' },
      before: { cancelTo: '/old' },
    });

    change();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await expect.poll(() => router.state.location.pathname).toBe('/new');
  });
});
