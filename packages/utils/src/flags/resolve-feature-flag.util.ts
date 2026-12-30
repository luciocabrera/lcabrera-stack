type ResolveFeatureFlagArgs = {
  /** The answer for a value that is unset, empty or none of the known words. */
  readonly fallback: boolean;
  /** Case and surrounding spaces do not matter. */
  readonly value: string | undefined;
};

const FLAG_WORDS: ReadonlyMap<string, boolean> = new Map([
  ['0', false],
  ['1', true],
  ['disabled', false],
  ['enabled', true],
  ['false', false],
  ['no', false],
  ['off', false],
  ['on', true],
  ['true', true],
  ['yes', true],
]);

export const resolveFeatureFlag = ({
  fallback,
  value,
}: ResolveFeatureFlagArgs) =>
  FLAG_WORDS.get(String(value).trim().toLowerCase()) ?? fallback;
