type ToSlugArgs = {
  /** The answer when the text holds no letter or digit a slug can keep. Returned as it is, so pass a slug. */
  readonly fallback: string;
  readonly text: string;
};

export const toSlug = ({ fallback, text }: ToSlugArgs) => {
  const plainText = text
    .normalize('NFKD')
    .replaceAll(/\p{M}/gu, '')
    .toLowerCase();

  return plainText.match(/[a-z\d]+/g)?.join('-') ?? fallback;
};
