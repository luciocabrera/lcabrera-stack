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

import type { FormSubmission } from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form/Form.component';

type TwoFormsProps = { readonly submission: FormSubmission };

const TwoForms = ({ submission }: TwoFormsProps) =>
  ['Save', 'Send'].map((label) => (
    <Form<Record<string, unknown>>
      fields={[{ accessor: 'name', label: 'Name', type: 'text' }]}
      key={label}
      mode='create'
      submission={submission}
      submitLabel={label}
    />
  ));

const pages = {
  fetcher: () => <TwoForms submission='fetcher' />,
  navigation: () => <TwoForms submission='navigation' />,
};

const isBusy = (name: string) =>
  screen.getByRole('button', { name }).getAttribute('aria-disabled') === 'true';

afterEach(cleanup);

describe.each(['navigation', 'fetcher'] as const)(
  'useIsFormSubmitting with submission %s',
  (submission) => {
    it('is true for the form that is being sent and no other, whose button keeps the focus and sends once', async () => {
      const action = vi.fn(() => new Promise(() => {}));
      const Stub = createRoutesStub([
        {
          action,
          Component: pages[submission],
          path: '/',
        },
      ]);
      render(<Stub />);
      const save = screen.getByRole<HTMLButtonElement>('button', {
        name: 'Save',
      });
      save.focus();
      expect(isBusy('Save')).toBe(false);

      fireEvent.click(save);

      await waitFor(() => {
        expect(isBusy('Save')).toBe(true);
      });
      expect(isBusy('Send')).toBe(false);
      expect(document.activeElement).toBe(save);

      fireEvent.click(save);
      expect(action).toHaveBeenCalledTimes(1);
    });
  },
);
