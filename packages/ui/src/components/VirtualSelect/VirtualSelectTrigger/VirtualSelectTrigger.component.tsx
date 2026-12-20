import { useTriggerStyleProps } from './hooks/useTriggerStyleProps.hook';
import { useVirtualSelectTrigger } from './hooks/useVirtualSelectTrigger.hook';
import { assignTriggerRef } from './utils';
import { VirtualSelectDivTrigger } from './VirtualSelectDivTrigger/VirtualSelectDivTrigger.component';

export const VirtualSelectTrigger = () => {
  const {
    chevron,
    content,
    controlProps,
    isInert,
    shouldUseDivTrigger,
    shouldUseTagButtons,
    triggerRef,
  } = useVirtualSelectTrigger();
  const buttonStyleProps = useTriggerStyleProps({
    hasTags: false,
    isStatic: false,
  });

  if (shouldUseDivTrigger) {
    return (
      <VirtualSelectDivTrigger
        controlProps={controlProps}
        hasTags={shouldUseTagButtons}
        triggerRef={triggerRef}
      >
        {content}
        {chevron}
      </VirtualSelectDivTrigger>
    );
  }

  return (
    <button
      {...controlProps}
      disabled={isInert}
      ref={(node) => {
        assignTriggerRef({ node, triggerRef });
      }}
      type='button'
      {...buttonStyleProps}
    >
      {content}
      {chevron}
    </button>
  );
};
