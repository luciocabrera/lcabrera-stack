/**
 * The route components and the fields provider `createGetFormRoutesStub` mounts.
 */

import type { ReactNode } from 'react';

import { createContext, use } from 'react';
import { Form, useLoaderData } from 'react-router';

type GetFormFieldsProviderProps = {
  readonly children: ReactNode;
  readonly fields: ReactNode;
};

const GetFormFieldsContext = createContext<ReactNode>(undefined);

export const GetFormFieldsProvider = ({
  children,
  fields,
}: GetFormFieldsProviderProps) => (
  <GetFormFieldsContext value={fields}>{children}</GetFormFieldsContext>
);

export const GetFormRoute = () => (
  <Form action='/results' method='get'>
    {use(GetFormFieldsContext)}
    <button type='submit'>Apply</button>
  </Form>
);

export const GetFormResultsRoute = () => (
  <output>{useLoaderData<string>()}</output>
);
