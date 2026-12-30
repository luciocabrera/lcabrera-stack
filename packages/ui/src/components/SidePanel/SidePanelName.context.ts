import type { AriaAttributes } from 'react';

import { createContext } from 'react';

export const SidePanelNameContext = createContext<
  Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'>
>({});
