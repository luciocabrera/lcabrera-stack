type ReadSavedTableChoiceArgs<TChoice> = {
  readonly choices: Readonly<Record<string, TChoice>> | undefined;
  readonly choicesKey: string | undefined;
};

export const readSavedTableChoice = <TChoice>({
  choices,
  choicesKey,
}: ReadSavedTableChoiceArgs<TChoice>) =>
  choicesKey === undefined ? undefined : choices?.[choicesKey];
