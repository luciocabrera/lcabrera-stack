import { use } from 'react';

import { useStore } from '#ui/hooks/useStore.hook';

import type {
  FormLeaveHostProps,
  FormLeaveState,
} from '../FormLeaveGuard.types';

import { FormLeaveAsker } from '../FormLeaveAsker/FormLeaveAsker.component';
import { FormLeaveContext } from '../FormLeaveContext/FormLeaveContext.context';

export const FormLeaveHost = ({ children }: FormLeaveHostProps) => {
  const outerStore = use(FormLeaveContext);
  const store = useStore<FormLeaveState>({ sources: [] });

  if (outerStore !== undefined) return children;

  return (
    <FormLeaveContext value={store}>
      {children}
      <FormLeaveAsker store={store} />
    </FormLeaveContext>
  );
};
