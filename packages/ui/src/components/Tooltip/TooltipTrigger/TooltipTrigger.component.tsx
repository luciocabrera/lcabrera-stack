import type { KeyboardEvent } from 'react';

import * as stylex from '@stylexjs/stylex';

import type { TooltipTriggerProps } from './TooltipTrigger.types';

import { styles } from './TooltipTrigger.stylex';
import { getIsNativeInteractiveElement } from './utils/getIsNativeInteractiveElement.util';

export const TooltipTrigger = ({
  anchorName,
  children,
  id,
  isPassive = false,
  onHide,
  onShow,
  ref,
}: TooltipTriggerProps) => {
  const shouldUseInteractiveTrigger =
    !isPassive && !getIsNativeInteractiveElement(children);

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Escape') {
      onHide();
      return;
    }

    if (!(event.key === 'Enter' || event.key === ' ')) {
      return;
    }

    event.preventDefault();
    onShow();
  };

  return (
    <span
      aria-describedby={isPassive ? undefined : id}
      onBlur={onHide}
      onFocus={onShow}
      onKeyDown={shouldUseInteractiveTrigger ? handleKeyDown : undefined}
      onMouseEnter={onShow}
      onMouseLeave={onHide}
      onTouchEnd={onHide}
      onTouchStart={onShow}
      ref={ref}
      role={shouldUseInteractiveTrigger ? 'button' : undefined}
      tabIndex={shouldUseInteractiveTrigger ? 0 : undefined}
      {...stylex.props(styles.trigger(anchorName))}
    >
      {children}
    </span>
  );
};
