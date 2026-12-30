type ToUniqueSlugArgs = {
  readonly slug: string;
  readonly takenSlugs: ReadonlySet<string>;
};

const FIRST_SUFFIX = 2;

export const toUniqueSlug = ({ slug, takenSlugs }: ToUniqueSlugArgs) => {
  if (!takenSlugs.has(slug)) return slug;

  let suffix = FIRST_SUFFIX;

  while (takenSlugs.has(`${slug}-${suffix}`)) suffix += 1;

  return `${slug}-${suffix}`;
};
