import type { ReactNode, Ref } from 'react';

import type { FormHandle } from '#ui/components/Form/Form.types';

export type FormHandleProps<TValues extends Record<string, unknown>> = {
  readonly children: ReactNode;
  readonly ref?: Ref<FormHandle<TValues>>;
};
