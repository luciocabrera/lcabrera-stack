/**
 * A two-route stub for testing a GET form: the form at `/`, submitting to `/results`, whose loader returns the query it was sent and renders it in an `output`.
 */

import type { ReactNode } from 'react';

import { createRoutesStub } from 'react-router';
import { vi } from 'vite-plus/test';

import {
  GetFormFieldsProvider,
  GetFormResultsRoute,
  GetFormRoute,
} from './getFormRoutes.util';

type CreateGetFormRoutesStubArgs = {
  readonly fields: ReactNode;
};

export const createGetFormRoutesStub = ({
  fields,
}: CreateGetFormRoutesStubArgs) => {
  const resultsLoader = vi.fn(
    ({ request }: { readonly request: Request }) => new URL(request.url).search,
  );
  const Stub = createRoutesStub([
    { Component: GetFormRoute, path: '/' },
    {
      Component: GetFormResultsRoute,
      loader: resultsLoader,
      path: '/results',
    },
  ]);
  const tree = (
    <GetFormFieldsProvider fields={fields}>
      <Stub initialEntries={['/']} />
    </GetFormFieldsProvider>
  );

  return { resultsLoader, tree };
};
