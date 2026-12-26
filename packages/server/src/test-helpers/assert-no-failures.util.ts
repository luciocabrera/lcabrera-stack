type AssertNoFailuresArgs = {
  readonly failures: readonly string[];
  readonly title: string;
};

export const assertNoFailures = ({ failures, title }: AssertNoFailuresArgs) => {
  if (failures.length === 0) {
    return;
  }

  throw new Error(
    [title, ...failures.map((failure) => `- ${failure}`)].join('\n'),
  );
};
