import { useState } from 'react';

type UseIsTableEmptyArgs = {
  readonly hasNoRows: boolean;
  readonly isLoading: boolean;
};

export const useIsTableEmpty = ({
  hasNoRows,
  isLoading,
}: UseIsTableEmptyArgs) => {
  const [wasEmpty, setWasEmpty] = useState(false);

  if (!isLoading && wasEmpty !== hasNoRows) setWasEmpty(hasNoRows);

  return hasNoRows && (wasEmpty || !isLoading);
};
