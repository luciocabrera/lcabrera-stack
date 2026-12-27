import type { ConfirmationProviderProps } from './ConfirmationContext.types';

import { ConfirmationContext } from './ConfirmationContext.context';

export const ConfirmationProvider = ({
  children,
  setting = {},
}: ConfirmationProviderProps) => (
  <ConfirmationContext value={setting}>{children}</ConfirmationContext>
);
