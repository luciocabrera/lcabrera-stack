type ToOwnStackMetaStateArgs = {
  readonly singular: string;
  readonly title: string | undefined;
};

export const toOwnStackMetaState = ({
  singular,
  title,
}: ToOwnStackMetaStateArgs) =>
  title === undefined ? {} : { title: { plural: title, singular } };
