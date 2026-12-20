// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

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

const isDisabled = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name }).disabled;

afterEach(cleanup);

describe.each(['navigation', 'fetcher'] as const)(
  'useIsFormSubmitting with submission %s',
  (submission) => {
    it('is true for the form that is being sent and no other', async () => {
      const Stub = createRoutesStub([
        {
          action: () => new Promise(() => {}),
          Component: pages[submission],
          path: '/',
        },
      ]);
      render(<Stub />);
      expect(isDisabled('Save')).toBe(false);

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));

      await waitFor(() => {
        expect(isDisabled('Save')).toBe(true);
      });
      expect(isDisabled('Send')).toBe(false);
    });
  },
);
