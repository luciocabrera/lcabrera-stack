import { useRef, useState } from 'react';

import { getEarlyText } from '#ui/components/Form/utils/getEarlyText.util';
import { readEarlyTextarea } from '#ui/components/Form/utils/readEarlyTextarea.util';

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
  const [textareaText] = useState(() =>
    readEarlyTextarea({ fieldId, servedText }),
  );
  const unusedTextRef = useRef(textareaText);

  useAdoptEarlyInput({
    adopt: (control) => {
      const text =
        getEarlyText({ control, servedText }) ?? unusedTextRef.current;
      unusedTextRef.current = undefined;

      if (text !== undefined) onText(text);
    },
    fieldId,
  });
};
