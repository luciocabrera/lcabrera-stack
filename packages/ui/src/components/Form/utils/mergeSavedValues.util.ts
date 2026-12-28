import { isFormDirty } from './isFormDirty.util';

type MergeSavedValuesArgs<TValues extends Record<string, unknown>> = {
  readonly accessors: readonly (keyof TValues & string)[];
  readonly current: TValues;
  readonly saved: TValues;
  readonly sent: TValues;
};

export const mergeSavedValues = <TValues extends Record<string, unknown>>({
  accessors,
  current,
  saved,
  sent,
}: MergeSavedValuesArgs<TValues>) => {
  const editedSince = accessors.filter((accessor) =>
    isFormDirty({
      accessors: [accessor],
      currentValues: current,
      initialValues: sent,
    }),
  );

  return {
    ...saved,
    ...Object.fromEntries(
      editedSince.map((accessor) => [accessor, current[accessor]] as const),
    ),
  };
};
