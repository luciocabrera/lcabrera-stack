import { useImperativeHandle } from 'react';

import {
  useResetFormValues,
  useSetFormValues,
  useShowFormErrors,
} from '#ui/components/Form/contexts/FormContext/actions';

import type { FormHandleProps } from './FormHandle.types';

export const FormHandle = <TValues extends Record<string, unknown>>({
  children,
  ref,
}: FormHandleProps<TValues>) => {
  const reset = useResetFormValues<TValues>();
  const setValues = useSetFormValues<TValues>();
  const showErrors = useShowFormErrors<TValues>();

  useImperativeHandle(ref, () => ({ reset, setValues, showErrors }), [
    reset,
    setValues,
    showErrors,
  ]);

  return children;
};
