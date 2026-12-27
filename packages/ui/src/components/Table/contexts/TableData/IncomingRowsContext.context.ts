import { createContext } from 'react';

import type { IncomingRowsContextValue } from './TableDataContext.types';

export const IncomingRowsContext = createContext<
  IncomingRowsContextValue | undefined
>(undefined);

IncomingRowsContext.displayName = 'IncomingRowsContext';
