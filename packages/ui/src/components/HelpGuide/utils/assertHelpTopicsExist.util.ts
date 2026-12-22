import type { HelpTopic } from '../HelpGuide.types';

type AssertHelpTopicsExistArgs<TId extends string> = {
  readonly ids: readonly NoInfer<TId>[];
  readonly topics: readonly HelpTopic<TId>[];
};

export const assertHelpTopicsExist = <TId extends string>({
  ids,
  topics,
}: AssertHelpTopicsExistArgs<TId>) => {
  const known = new Set<string>(topics.map(({ id }) => id));
  const missing = [...new Set(ids).difference(known)];

  if (missing.length > 0) {
    throw new Error(`No help topic has the id: ${missing.join(', ')}`);
  }
};
