import { createContext } from 'react';

import type { AgendaGroupContextValue } from './AgendaGroupContext.types';

export const AgendaGroupContext = createContext<
  AgendaGroupContextValue | undefined
>(undefined);
