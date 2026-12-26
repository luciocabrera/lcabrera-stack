import { useRef, useState } from 'react';

import { getEarlyText } from '#ui/components/Form/utils/getEarlyText.util';
import { readEarlyTextarea } from '#ui/components/Form/utils/readEarlyTextarea.util';
import { restoreEarlyTextarea } from '#ui/components/Form/utils/restoreEarlyTextarea.service';
import { useIsHydrated } from '#ui/hooks/useIsHydrated.hook';

import { useAdoptEarlyInput } from './useAdoptEarlyInput.hook';

type UseAdoptEarlyTextArgs = {
  readonly fieldId: string;
  readonly onText: (text: string) => void;
  readonly servedText: string;
};

export const useAdoptEarlyText = ({
  fieldId,
  onText,
  servedText,
}: UseAdoptEarlyTextArgs) => {
  const isHydrated = useIsHydrated();
  const [earlyTextarea] = useState(() =>
    isHydrated ? undefined : readEarlyTextarea({ fieldId, servedText }),
  );
  const unusedTextareaRef = useRef(earlyTextarea);

  useAdoptEarlyInput({
    adopt: (control) => {
      const early = unusedTextareaRef.current;
      unusedTextareaRef.current = undefined;

      if (early) restoreEarlyTextarea({ control, early });

      const text = getEarlyText({ control, servedText });

      if (text !== undefined) onText(text);
    },
    fieldId,
  });
};
