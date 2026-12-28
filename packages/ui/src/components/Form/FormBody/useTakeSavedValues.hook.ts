/**
 * After a save that redirects back to the page, the form takes the values the loader then gives.
 * The redirect is what tells a save from a failure. An action result cannot: a second failure can return the same one as the first.
 * A layout effect does it, so the reader never sees the sent values next to the new data.
 */
import { useLayoutEffect, useRef } from 'react';
import { useFetcher, useLocation, useNavigationType } from 'react-router';

import { useGetFormId } from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { getInitialValues } from '#ui/components/Form/utils/getInitialValues.util';
import { mergeSavedValues } from '#ui/components/Form/utils/mergeSavedValues.util';
import { isNewRedirect } from '#ui/utils/isNewRedirect.util';

type SentForm = {
  readonly hasStarted: boolean;
  readonly location: ReturnType<typeof useLocation>;
  readonly values: Record<string, unknown>;
};

export const useTakeSavedValues = (
  initialValues: Record<string, unknown> | undefined,
) => {
  const { fieldsStore, metaStore } = useFormContextValue();
  const sentRef = useRef<SentForm>(undefined);
  const { state } = useFetcher({ key: useGetFormId() });
  const location = useLocation();
  const historyAction = useNavigationType();
  const isIdle = state === 'idle';

  useLayoutEffect(() => {
    const sent = sentRef.current;

    if (sent === undefined) return;

    if (!isIdle) {
      sentRef.current = { ...sent, hasStarted: true, location };
      return;
    }

    const hasMoved = location.key !== sent.location.key;

    if (!hasMoved && !sent.hasStarted) return;

    sentRef.current = undefined;

    if (
      !isNewRedirect({ historyAction, location, startLocation: sent.location })
    )
      return;

    const { leafFields } = metaStore.get();
    const saved = getInitialValues({ initialValues, leafFields });

    fieldsStore.set({
      errors: {},
      initialValues: saved,
      values: mergeSavedValues({
        accessors: leafFields.map(({ accessor }) => accessor),
        current: fieldsStore.get().values,
        saved,
        sent: sent.values,
      }),
    });
  }, [fieldsStore, historyAction, initialValues, isIdle, location, metaStore]);

  return () => {
    sentRef.current =
      metaStore.get().mode === 'edit'
        ? { hasStarted: false, location, values: fieldsStore.get().values }
        : undefined;
  };
};
