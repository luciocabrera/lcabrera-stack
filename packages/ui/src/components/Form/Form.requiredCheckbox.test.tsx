// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { LeafFieldDef } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly agreed: boolean; readonly name: string };

const MESSAGE = 'Please agree first.';

const FIELDS: readonly LeafFieldDef<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
  {
    accessor: 'agreed',
    clientValidation: { message: MESSAGE, required: true },
    label: 'I agree',
    type: 'boolean',
  },
];

const ConsentForm = () => (
  <Form<Values>
    fields={FIELDS}
    initialValues={{ agreed: false, name: 'Ada' }}
    mode='create'
    submitLabel='Send'
  />
);

const renderForm = () => {
  const action = vi.fn(async ({ request }: { readonly request: Request }) => {
    const formData = await request.formData();

    return { agreed: formData.get('agreed') };
  });
  const Stub = createRoutesStub([
    {
      action,
      Component: ConsentForm,
      path: '/',
    },
  ]);

  render(<Stub />);

  return { action };
};

const submit = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
};

describe('Form with a required checkbox', () => {
  afterEach(cleanup);

  it('is not sent while the box is unticked, and focuses the box', async () => {
    const { action } = renderForm();
    const box = await screen.findByRole('checkbox');

    submit();

    expect(await screen.findByText(MESSAGE)).toBeDefined();
    await waitFor(() => {
      expect(document.activeElement).toBe(box);
    });
    expect(action).not.toHaveBeenCalled();
  });

  it('shows that the box is required before anything is sent', async () => {
    renderForm();

    const box = await screen.findByRole('checkbox', { name: /^I agree/u });

    expect(box.hasAttribute('required')).toBe(true);
    expect(screen.getByText(/^I agree/u).textContent).toBe('I agree *');
  });

  it('is sent once the box is ticked', async () => {
    const { action } = renderForm();

    fireEvent.click(await screen.findByRole('checkbox'));
    submit();

    await waitFor(() => {
      expect(action).toHaveBeenCalledOnce();
    });
    expect(screen.queryByText(MESSAGE)).toBeNull();
  });
});
