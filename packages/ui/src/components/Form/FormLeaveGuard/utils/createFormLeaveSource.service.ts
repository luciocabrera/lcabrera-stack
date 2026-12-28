import type { FormContextValue } from '#ui/components/Form/contexts/FormContext/FormContext.types';

import { isFormDirty } from '#ui/components/Form/utils/isFormDirty.util';

import type { FormLeaveSource } from '../FormLeaveGuard.types';

type CreateFormLeaveSourceArgs = FormContextValue &
  Pick<FormLeaveSource, 'element'>;

export const createFormLeaveSource = ({
  element,
  fieldsStore,
  metaStore,
}: CreateFormLeaveSourceArgs): FormLeaveSource => {
  const isUnsaved = () => {
    const { leafFields, mode, shouldAskBeforeLeaving } = metaStore.get();
    const { initialValues, values } = fieldsStore.get();

    return (
      element.isConnected &&
      shouldAskBeforeLeaving &&
      mode !== 'view' &&
      isFormDirty({
        accessors: leafFields.map(({ accessor }) => accessor),
        currentValues: values,
        initialValues,
      })
    );
  };

  return {
    allowLeave: () => {
      if (isUnsaved()) metaStore.set({ isLeaveAllowed: true });
    },
    element,
    formId: metaStore.get().formId,
    isUnsaved,
    subscribe: (callback) => {
      const unsubscribeFields = fieldsStore.subscribe(callback);
      const unsubscribeMeta = metaStore.subscribe(callback);

      return () => {
        unsubscribeFields();
        unsubscribeMeta();
      };
    },
    takePermission: () => {
      const { isLeaveAllowed } = metaStore.get();

      metaStore.set({ isLeaveAllowed: false });

      return isLeaveAllowed;
    },
  };
};
