import { createContext } from 'react';

import type { TableColumn } from '#ui/components/Table/Table.types';

export const DeclaredColumnsContext = createContext<
  readonly TableColumn<Record<string, unknown>>[] | undefined
>(undefined);

DeclaredColumnsContext.displayName = 'DeclaredColumnsContext';
