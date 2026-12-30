import type { AriaAttributes } from 'react';

import { createContext } from 'react';

/** The panel's accessible name, for a part of it that needs one too. */
export const SidePanelNameContext = createContext<
  Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'>
>({});
