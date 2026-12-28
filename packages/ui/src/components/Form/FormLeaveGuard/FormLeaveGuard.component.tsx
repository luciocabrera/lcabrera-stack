import {
  useGetFormLeafFields,
  useGetFormMode,
  useGetIsFormDirty,
  useGetShouldAskBeforeLeaving,
} from '#ui/components/Form/contexts/FormContext/selectors';

import { FormLeaveQuestion } from './FormLeaveQuestion/FormLeaveQuestion.component';

export const FormLeaveGuard = () => {
  const mode = useGetFormMode();
  const shouldAsk = useGetShouldAskBeforeLeaving();
  const leafFields = useGetFormLeafFields();
  const isDirty = useGetIsFormDirty(leafFields.map((field) => field.accessor));

  return shouldAsk && isDirty && mode !== 'view' && <FormLeaveQuestion />;
};
