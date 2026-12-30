import type { RadioOption } from '../../RadioOptionGroup.types';

export type RadioOptionTextProps = {
  readonly descriptionId: string;
  readonly isDisabled: boolean;
  readonly labelId: string;
  readonly option: Pick<RadioOption, 'description' | 'label'>;
};
