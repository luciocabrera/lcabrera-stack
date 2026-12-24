import type { FormProps } from './Form.types';

import { FormProvider } from './contexts';
import { FormBody } from './FormBody/FormBody.component';
import { FormHandle } from './FormHandle/FormHandle.component';

export const Form = <TValues extends Record<string, unknown>>({
  action,
  children,
  method,
  ref,
  ...providerProps
}: FormProps<TValues>) => {
  return (
    <FormProvider {...providerProps}>
      <FormHandle<TValues> ref={ref}>
        <FormBody action={action} method={method}>
          {children}
        </FormBody>
      </FormHandle>
    </FormProvider>
  );
};
