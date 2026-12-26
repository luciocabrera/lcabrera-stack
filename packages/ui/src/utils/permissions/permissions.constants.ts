import { createContext } from 'react-router';

import type { RouteAccess } from './permissions.types';

export const permissionsContext = createContext<RouteAccess>();
