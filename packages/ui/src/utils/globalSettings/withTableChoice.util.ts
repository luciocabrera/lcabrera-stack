type WithTableChoiceArgs<TChoice> = {
  readonly choice: TChoice | undefined;
  readonly key: string;
  readonly saved: Readonly<Record<string, TChoice>> | undefined;
};

export const withTableChoice = <TChoice>({
  choice,
  key,
  saved = {},
}: WithTableChoiceArgs<TChoice>): Readonly<Record<string, TChoice>> => {
  const others = Object.entries(saved).filter(([savedKey]) => savedKey !== key);

  return Object.fromEntries(
    choice === undefined ? others : [...others, [key, choice]],
  );
};
