import { useAdoptEarlyInput } from './useAdoptEarlyInput.hook';

type UseAdoptEarlyChoiceArgs = {
  readonly fieldId: string;
  readonly setValue: (value: string) => void;
  readonly value: unknown;
};

export const useAdoptEarlyChoice = ({
  fieldId,
  setValue,
  value,
}: UseAdoptEarlyChoiceArgs) => {
  useAdoptEarlyInput({
    adopt: (control) => {
      if (
        control instanceof HTMLInputElement &&
        control.checked &&
        control.value !== value
      ) {
        setValue(control.value);
      }
    },
    fieldId,
  });
};
