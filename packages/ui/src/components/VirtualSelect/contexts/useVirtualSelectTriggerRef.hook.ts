import type { VirtualSelectContextValue } from './VirtualSelectContext.types';

import { useVirtualSelectContextValue } from './useVirtualSelectContextValue.hook';

export const useVirtualSelectTriggerRef =
  (): VirtualSelectContextValue['triggerRef'] =>
    useVirtualSelectContextValue().triggerRef;
