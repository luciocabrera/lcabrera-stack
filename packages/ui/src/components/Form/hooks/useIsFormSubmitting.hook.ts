import { useFetcher, useNavigation } from 'react-router';

import {
  useGetFormId,
  useGetFormSubmission,
} from '#ui/components/Form/contexts/FormContext/selectors';

export const useIsFormSubmitting = () => {
  const formId = useGetFormId();
  const submission = useGetFormSubmission();
  const navigation = useNavigation();
  const fetcher = useFetcher({ key: formId });

  return submission === 'fetcher'
    ? fetcher.state !== 'idle'
    : navigation.state === 'submitting' &&
        navigation.formData?.get('formId') === formId;
};
