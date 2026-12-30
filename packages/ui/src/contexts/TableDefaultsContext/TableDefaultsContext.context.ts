import { createContext } from 'react';

import type { TableDefaults } from './TableDefaultsContext.types';

export const TableDefaultsContext = createContext<TableDefaults>({});

TableDefaultsContext.displayName = 'TableDefaultsContext';
