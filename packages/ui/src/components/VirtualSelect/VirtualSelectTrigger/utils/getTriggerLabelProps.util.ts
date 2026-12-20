import { getTriggerValueIds } from './getTriggerValueIds.util';

type GetTriggerLabelPropsArgs = {
  readonly describedBy?: string;
  readonly hasOwnLabel: boolean;
  readonly isInvalid?: boolean;
  readonly labelId?: string;
  readonly triggerId?: string;
  readonly valueCount: number;
};

export const getTriggerLabelProps = ({
  describedBy = '',
  hasOwnLabel,
  isInvalid = false,
  labelId,
  triggerId,
  valueCount,
}: GetTriggerLabelPropsArgs) => {
  const valueIds =
    hasOwnLabel || labelId === undefined || triggerId === undefined
      ? []
      : getTriggerValueIds({ triggerId, valueCount });
  const descriptionIds = [...valueIds, describedBy].join(' ').trim();

  return {
    'aria-describedby': descriptionIds || undefined,
    'aria-invalid': isInvalid || undefined,
    'aria-labelledby': hasOwnLabel ? `${labelId} ${triggerId}` : labelId,
    id: triggerId,
  };
};
