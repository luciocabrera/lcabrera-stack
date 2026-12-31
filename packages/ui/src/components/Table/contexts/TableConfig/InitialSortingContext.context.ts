import { createContext } from 'react';

import type { SortingState } from '#ui/components/Table/Table.types';

export const InitialSortingContext = createContext<
  Readonly<SortingState<Record<string, unknown>>> | undefined
>(undefined);
