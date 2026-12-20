type GetTriggerValueIdsArgs = {
  readonly triggerId: string;
  readonly valueCount: number;
};

export const getTriggerValueIds = ({
  triggerId,
  valueCount,
}: GetTriggerValueIdsArgs) =>
  Array.from(
    { length: valueCount },
    (_, index) => `${triggerId}-value-${index}`,
  );
