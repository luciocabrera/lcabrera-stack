import { createContext } from 'react';

import type { ConfirmationSetting } from './ConfirmationContext.types';

export const ConfirmationContext = createContext<ConfirmationSetting>({});

ConfirmationContext.displayName = 'ConfirmationContext';
