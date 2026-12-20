import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { VirtualSelectTriggerRef } from '../VirtualSelectTrigger.types';

export type VirtualSelectDivTriggerProps = {
  readonly children: ReactNode;
  readonly controlProps: ComponentPropsWithoutRef<'div'>;
  readonly hasTags: boolean;
  readonly triggerRef: VirtualSelectTriggerRef;
};
