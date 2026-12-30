import { createContext } from 'react';

import type { TableCardField } from '../../Table.types';

export const TableCardFieldsContext = createContext<
  readonly TableCardField<Record<string, unknown>>[] | undefined
>(undefined);
