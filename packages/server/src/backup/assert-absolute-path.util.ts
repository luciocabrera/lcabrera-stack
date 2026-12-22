import { isAbsolute } from 'node:path';

type AssertAbsolutePathArgs = {
  readonly label: string;
  readonly value: string;
};

export const assertAbsolutePath = ({
  label,
  value,
}: AssertAbsolutePathArgs) => {
  if (!isAbsolute(value) || value.includes('\0')) {
    throw new TypeError(
      `${label} must be an absolute path; it is ${JSON.stringify(value)}.`,
    );
  }
};
