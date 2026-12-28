import { use, useEffect } from 'react';

import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

import type { FormLeaveGuardProps } from '../FormLeaveGuard.types';

import { FormLeaveContext } from '../FormLeaveContext/FormLeaveContext.context';
import { createFormLeaveSource } from '../utils/createFormLeaveSource.service';

export const useReportUnsavedChanges = (
  anchorRef: FormLeaveGuardProps['anchorRef'],
) => {
  const store = use(FormLeaveContext);
  const { fieldsStore, metaStore } = useFormContextValue();

  useEffect(() => {
    const element = anchorRef.current;

    if (store === undefined || element === null) return;

    const reported = createFormLeaveSource({
      element,
      fieldsStore,
      metaStore,
    });
    const listOthers = () =>
      store
        .get()
        .sources.filter(
          (source) =>
            source.formId !== reported.formId && source.element.isConnected,
        );

    store.set({ sources: [...listOthers(), reported] });

    return () => {
      if (!element.isConnected) store.set({ sources: listOthers() });
    };
  }, [anchorRef, fieldsStore, metaStore, store]);
};
