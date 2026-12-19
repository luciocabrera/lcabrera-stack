// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import {
  useGetFieldError,
  useGetFieldValue,
} from '#ui/components/Form/contexts/FormContext/selectors';

import { FormProvider } from '../FormContext.provider';
import { useSetFieldValue } from './useSetFieldValue.hook';
import { useSubmitForm } from './useSubmitForm.hook';

type Values = { readonly email: string; readonly name: string };

const fields: readonly FieldNode<Values>[] = [
  {
    accessor: 'name',
    clientValidation: { message: 'Name is missing', required: true },
    label: 'Name',
    type: 'text',
  },
  {
    accessor: 'email',
    clientValidation: { message: 'Email is missing', required: true },
    label: 'Email',
    type: 'email',
  },
];

const serverErrors = { email: 'Email is taken', name: 'Name is taken' };

const useProbe = () => ({
  emailError: useGetFieldError<Values>('email'),
  name: useGetFieldValue<Values>('name'),
  nameError: useGetFieldError<Values>('name'),
  setFieldValue: useSetFieldValue<Values>(),
  submit: useSubmitForm<Values>(),
});

const ServerErrorsWrapper = ({
  children,
}: {
  readonly children: ReactNode;
}) => (
  <FormProvider<Values>
    cancelTo='/'
    fields={fields}
    mode='create'
    serverErrors={serverErrors}
  >
    {children}
  </FormProvider>
);

const Wrapper = ({ children }: { readonly children: ReactNode }) => (
  <FormProvider<Values> cancelTo='/' fields={fields} mode='create'>
    {children}
  </FormProvider>
);

afterEach(cleanup);

describe('useSetFieldValue', () => {
  it('drops the server error of the changed field and keeps the others', () => {
    const { result } = renderHook(useProbe, { wrapper: ServerErrorsWrapper });

    expect(result.current.nameError).toBe('Name is taken');

    act(() => {
      result.current.setFieldValue({ accessor: 'name', value: 'Ada' });
    });

    expect(result.current.name).toBe('Ada');
    expect(result.current.nameError).toBeUndefined();
    expect(result.current.emailError).toBe('Email is taken');
  });

  it('drops a client error, which comes back when the next submit fails', () => {
    const { result } = renderHook(useProbe, { wrapper: Wrapper });

    act(() => {
      result.current.submit();
    });

    expect(result.current.nameError).toBe('Name is missing');

    act(() => {
      result.current.setFieldValue({ accessor: 'name', value: '' });
    });

    expect(result.current.nameError).toBeUndefined();
    expect(result.current.emailError).toBe('Email is missing');

    act(() => {
      result.current.submit();
    });

    expect(result.current.nameError).toBe('Name is missing');
  });
});
