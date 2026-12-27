import type { FieldOption } from '#ui/components/Form/Form.types';

type FindColorOptionArgs = {
  readonly options: readonly FieldOption[];
  readonly value: string;
};

export const findColorOption = ({ options, value }: FindColorOptionArgs) =>
  options.find((option) => option.value.toLowerCase() === value.toLowerCase());
