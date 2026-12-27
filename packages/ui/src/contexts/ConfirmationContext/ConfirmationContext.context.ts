import { createContext } from 'react';

import type { ConfirmationSetting } from './ConfirmationContext.types';

import { NO_CONFIRMATION_SETTING } from './ConfirmationContext.constants';

export const ConfirmationContext = createContext<ConfirmationSetting>(
  NO_CONFIRMATION_SETTING,
);

ConfirmationContext.displayName = 'ConfirmationContext';
