import type { VirtualListContextValue } from './VirtualListContext.types';

import { useVirtualListContextValue } from './useVirtualListContextValue.hook';

export const useVirtualListSearchInputRef =
  (): VirtualListContextValue['searchInputRef'] =>
    useVirtualListContextValue().searchInputRef;
