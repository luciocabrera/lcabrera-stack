import { useEffect, useEffectEvent } from 'react';

import type { TabsPanelMountProps } from './TabsPanelMount.types';

export const TabsPanelMount = ({ children, onMount }: TabsPanelMountProps) => {
  const reportMount = useEffectEvent(onMount);

  useEffect(() => {
    reportMount();
  }, []);

  return children;
};
