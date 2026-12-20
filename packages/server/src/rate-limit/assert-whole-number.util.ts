type AssertWholeNumberArgs = {
  readonly max?: number;
  readonly name: string;
  readonly value: number;
};

export const assertWholeNumber = ({
  max = Number.MAX_SAFE_INTEGER,
  name,
  value,
}: AssertWholeNumberArgs) => {
  if (!Number.isSafeInteger(value) || value < 1 || value > max) {
    throw new RangeError(`${name} must be a whole number from 1 to ${max}.`);
  }
};
