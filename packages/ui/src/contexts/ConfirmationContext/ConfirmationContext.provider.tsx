import type { ConfirmationProviderProps } from './ConfirmationContext.types';

import { NO_CONFIRMATION_SETTING } from './ConfirmationContext.constants';
import { ConfirmationContext } from './ConfirmationContext.context';

export const ConfirmationProvider = ({
  children,
  setting = NO_CONFIRMATION_SETTING,
}: ConfirmationProviderProps) => (
  <ConfirmationContext value={setting}>{children}</ConfirmationContext>
);
