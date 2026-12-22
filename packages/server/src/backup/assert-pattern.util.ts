type AssertPatternArgs = {
  readonly label: string;
  readonly pattern: RegExp;
  readonly rule: string;
  readonly value: string;
};

export const assertPattern = ({
  label,
  pattern,
  rule,
  value,
}: AssertPatternArgs) => {
  if (!pattern.test(value)) {
    throw new TypeError(
      `${label} must be ${rule}; it is ${JSON.stringify(value)}.`,
    );
  }
};
