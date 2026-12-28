/**
 * After a save that redirects back to the page, the form takes the values the loader then gives.
 * The redirect is what tells a save from a failure. An action result cannot: a second failure can return the same one as the first.
 * A layout effect does it, so the reader never sees the sent values next to the new data.
 */
import type { Location } from 'react-router';

import { useLayoutEffect, useRef } from 'react';
import { useFetcher, useLocation, useNavigationType } from 'react-router';

import { useSetSavedFormValues } from '#ui/components/Form/contexts/FormContext/actions';
import { useGetFormId } from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { isNewRedirect } from '#ui/utils/isNewRedirect.util';

type SentForm = {
  readonly hasStarted: boolean;
  readonly location: Location;
  readonly values: Record<string, unknown>;
};

export const useTakeSavedValues = (
  initialValues: Record<string, unknown> | undefined,
) => {
  const { fieldsStore, metaStore } = useFormContextValue();
  const setSavedValues = useSetSavedFormValues();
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
      initialValues === undefined ||
      !isNewRedirect({ historyAction, location, startLocation: sent.location })
    )
      return;

    setSavedValues({ initialValues, sent: sent.values });
  }, [historyAction, initialValues, isIdle, location, setSavedValues]);

  return () => {
    sentRef.current =
      metaStore.get().mode === 'edit'
        ? { hasStarted: false, location, values: fieldsStore.get().values }
        : undefined;
  };
};
