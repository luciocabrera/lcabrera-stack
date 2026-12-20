import type { VirtualSelectDivTriggerProps } from './VirtualSelectDivTrigger.types';

import {
  useGetIsAlwaysOpen,
  useGetIsInert,
} from '../../contexts/meta/selectors';
import { useTriggerStyleProps } from '../hooks/useTriggerStyleProps.hook';
import { assignTriggerRef } from '../utils';

export const VirtualSelectDivTrigger = ({
  children,
  controlProps,
  hasTags,
  triggerRef,
}: VirtualSelectDivTriggerProps) => {
  const isAlwaysOpen = useGetIsAlwaysOpen();
  const isInert = useGetIsInert();
  const styleProps = useTriggerStyleProps({ hasTags, isStatic: isAlwaysOpen });

  const interactionProps = isAlwaysOpen
    ? undefined
    : {
        ...controlProps,
        role: 'button' as const,
        tabIndex: isInert ? -1 : 0,
      };

  return (
    <div
      ref={(node) => {
        assignTriggerRef({ node, triggerRef });
      }}
      {...interactionProps}
      {...styleProps}
    >
      {children}
    </div>
  );
};
