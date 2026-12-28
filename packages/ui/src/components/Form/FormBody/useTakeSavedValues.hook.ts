/**
 * After a save that redirects back to the page, the form takes the values the loader then gives.
 * The redirect is what tells a save from a failure: it gives the page a new location key and leaves no action result, while a failed save returns one.
 * A layout effect does it, so the reader never sees the sent values next to the new data.
 */
import { useLayoutEffect, useRef } from 'react';
import {
  useActionData,
  useFetcher,
  useLocation,
  useNavigation,
} from 'react-router';

import {
  useGetFormId,
  useGetFormSubmission,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { getInitialValues } from '#ui/components/Form/utils/getInitialValues.util';
import { mergeSavedValues } from '#ui/components/Form/utils/mergeSavedValues.util';

type SentForm = {
  readonly locationKey: string;
  readonly result: unknown;
  readonly values: Record<string, unknown>;
};

export const useTakeSavedValues = (
  initialValues: Record<string, unknown> | undefined,
) => {
  const { fieldsStore, metaStore } = useFormContextValue();
  const sentRef = useRef<SentForm>(undefined);
  const submission = useGetFormSubmission();
  const fetcher = useFetcher<unknown>({ key: useGetFormId() });
  const actionData = useActionData<unknown>();
  const { key: locationKey } = useLocation();
  const navigation = useNavigation();
  const result = submission === 'fetcher' ? fetcher.data : actionData;
  const isIdle = navigation.state === 'idle' && fetcher.state === 'idle';

  useLayoutEffect(() => {
    const sent = sentRef.current;

    if (sent === undefined || !isIdle) return;

    if (result !== undefined && result !== sent.result) {
      sentRef.current = undefined;
      return;
    }

    if (locationKey === sent.locationKey) return;

    const { leafFields } = metaStore.get();
    const saved = getInitialValues({ initialValues, leafFields });

    sentRef.current = undefined;
    fieldsStore.set({
      errors: {},
      initialValues: saved,
      isErrorFocusPending: false,
      values: mergeSavedValues({
        accessors: leafFields.map(({ accessor }) => accessor),
        current: fieldsStore.get().values,
        saved,
        sent: sent.values,
      }),
    });
  }, [fieldsStore, initialValues, isIdle, locationKey, metaStore, result]);

  return () => {
    sentRef.current =
      metaStore.get().mode === 'edit'
        ? { locationKey, result, values: fieldsStore.get().values }
        : undefined;
  };
};
