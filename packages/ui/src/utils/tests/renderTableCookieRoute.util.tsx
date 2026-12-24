/**
 * Mounts an element under a memory router whose cookie action records the entries of each submission, so a suite can read what a table persisted.
 */

import type { ReactNode } from 'react';

import { act, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { AppProviders } from '#ui/components/AppProviders';
import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

type RecordSubmissionArgs = {
  readonly request: Request;
  readonly submissions: string[];
};

const recordSubmission = async ({
  request,
  submissions,
}: RecordSubmissionArgs) => {
  const formData = await request.formData();
  const entries = formData.get('entries');

  submissions.push(typeof entries === 'string' ? entries : '');

  return { ok: true };
};

export const renderTableCookieRoute = async (element: ReactNode) => {
  const submissions: string[] = [];
  const router = createMemoryRouter([
    { element: <AppProviders>{element}</AppProviders>, path: '/' },
    {
      action: async ({ request }) => recordSubmission({ request, submissions }),
      path: PERSIST_COOKIE_ACTION,
    },
  ]);

  await act(async () => {
    render(<RouterProvider router={router} />);
    await Promise.resolve();
  });

  return submissions;
};
