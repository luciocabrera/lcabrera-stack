type GetOptionIdArgs = {
  readonly index: number;
  readonly listboxId: string;
};

export const getOptionId = ({ index, listboxId }: GetOptionIdArgs) =>
  `${listboxId}-option-${index}`;
