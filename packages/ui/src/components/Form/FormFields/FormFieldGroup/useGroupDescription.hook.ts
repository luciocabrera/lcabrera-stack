import { useId } from 'react';

import type { UseGroupDescriptionArgs } from './FormFieldGroup.types';

export const useGroupDescription = ({
  description,
  label,
}: UseGroupDescriptionArgs) => {
  const descriptionId = useId();
  const labelId = useId();

  if (!description) {
    return { descriptionId: undefined, groupProps: {}, labelId: undefined };
  }

  const groupLabelId = label ? labelId : undefined;

  return {
    descriptionId,
    groupProps: {
      'aria-describedby': descriptionId,
      'aria-labelledby': groupLabelId,
      role: 'group' as const,
    },
    labelId: groupLabelId,
  };
};
