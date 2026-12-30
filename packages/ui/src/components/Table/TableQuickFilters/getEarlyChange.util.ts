type GetEarlyChangeArgs = {
  readonly early: string | undefined;
  readonly shown: string;
};

export const getEarlyChange = ({ early, shown }: GetEarlyChangeArgs) =>
  early === shown ? undefined : early;
