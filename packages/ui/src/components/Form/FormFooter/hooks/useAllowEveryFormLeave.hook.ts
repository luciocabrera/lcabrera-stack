import { use } from 'react';

import { useAllowFormLeave } from '#ui/components/Form/contexts/FormContext/actions';
import { FormLeaveContext } from '#ui/components/Form/FormLeaveGuard/FormLeaveContext/FormLeaveContext.context';

export const useAllowEveryFormLeave = () => {
  const allowLeave = useAllowFormLeave();
  const store = use(FormLeaveContext);

  return () => {
    const sources = store?.get().sources ?? [];

    allowLeave();

    for (const source of sources) source.allowLeave();
  };
};
