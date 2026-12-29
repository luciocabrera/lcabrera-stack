const COLLATION_NAME_PATTERN = /^[a-z][\w.@-]{0,62}$/i;

export const assertCollationName = (collation: string) => {
  if (!COLLATION_NAME_PATTERN.test(collation)) {
    throw new RangeError(`"${collation}" is not the name of a collation.`);
  }
};
