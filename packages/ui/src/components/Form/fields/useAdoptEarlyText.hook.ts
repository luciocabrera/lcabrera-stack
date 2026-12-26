import { getEarlyText } from '#ui/components/Form/utils/getEarlyText.util';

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
  useAdoptEarlyInput({
    adopt: (control) => {
      const text = getEarlyText({ control, servedText });

      if (text !== undefined) onText(text);
    },
    fieldId,
  });
};
