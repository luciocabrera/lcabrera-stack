import { Activity, use, useState } from 'react';

import type { TabsPanelActivityProps } from './TabsPanelActivity.types';

import { TabsCompletePanelsContext } from '../../contexts/TabsCompletePanelsContext/TabsCompletePanelsContext.context';
import { TabsPanelMount } from './TabsPanelMount/TabsPanelMount.component';

export const TabsPanelActivity = ({
  children,
  isActive,
}: TabsPanelActivityProps) => {
  const isCompleteFromStart = use(TabsCompletePanelsContext);
  const [hasMounted, setHasMounted] = useState(false);
  const isMounting = isCompleteFromStart && !hasMounted;

  return (
    <Activity mode={isActive || isMounting ? 'visible' : 'hidden'}>
      <TabsPanelMount
        onMount={() => {
          setHasMounted(true);
        }}
      >
        {children}
      </TabsPanelMount>
    </Activity>
  );
};
