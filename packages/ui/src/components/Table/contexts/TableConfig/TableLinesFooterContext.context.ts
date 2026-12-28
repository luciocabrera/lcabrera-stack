import type { ReactNode } from 'react';

import { createContext } from 'react';

export const TableLinesFooterContext = createContext<
  ((row: Record<string, unknown>) => ReactNode) | undefined
>(undefined);

TableLinesFooterContext.displayName = 'TableLinesFooterContext';
