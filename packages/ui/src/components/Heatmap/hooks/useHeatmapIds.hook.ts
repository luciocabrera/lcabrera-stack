import type { ReactNode } from 'react';

import { useId } from 'react';

type UseHeatmapIdsArgs = {
  readonly description?: ReactNode;
};

export const useHeatmapIds = ({ description }: UseHeatmapIdsArgs) => {
  const dots = useId();
  const hatch = useId();
  const titleId = useId();
  const descriptionId = useId();

  return {
    descriptionId: description === undefined ? undefined : descriptionId,
    patternIds: { dots, hatch },
    titleId,
  };
};
