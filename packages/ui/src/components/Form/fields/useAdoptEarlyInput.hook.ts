import { useEffectEvent, useLayoutEffect } from 'react';

import { findFieldControl } from '#ui/components/Form/utils/findFieldControl.util';

type UseAdoptEarlyInputArgs = {
  readonly adopt: (control: HTMLElement) => void;
  readonly fieldId: string;
};

export const useAdoptEarlyInput = ({
  adopt,
  fieldId,
}: UseAdoptEarlyInputArgs) => {
  const adoptControl = useEffectEvent(adopt);

  useLayoutEffect(() => {
    const control = findFieldControl(fieldId);

    if (control) adoptControl(control);
  }, [fieldId]);
};
