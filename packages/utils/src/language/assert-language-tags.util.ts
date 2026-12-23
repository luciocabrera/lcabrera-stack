const PRIMARY_SUBTAG = /^[a-z]{2,8}$/iu;

const SUBTAG = /^[\da-z]{1,8}$/iu;

export const assertLanguageTags = (languages: readonly string[]) => {
  const invalid = languages.find((language) =>
    language
      .split('-')
      .some(
        (part, index) => !(index === 0 ? PRIMARY_SUBTAG : SUBTAG).test(part),
      ),
  );

  if (invalid !== undefined) {
    throw new Error(
      `The language ${JSON.stringify(invalid)} is not a language tag`,
    );
  }
};
