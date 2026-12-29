import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';

import type { TooltipProps } from './Tooltip.types';

import { TRANSITION_DURATION_MS } from './Tooltip.constants';
import { TooltipContent } from './TooltipContent/TooltipContent.component';
import { TooltipTrigger } from './TooltipTrigger/TooltipTrigger.component';
import { getArrowOffset } from './utils';

export const Tooltip = ({
  children,
  content,
  customStylex,
  isChildInteractive,
  isOpen,
  placement = 'top',
}: TooltipProps) => {
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const hideTimeoutRef = useRef<
    ReturnType<typeof globalThis.setTimeout> | undefined
  >(undefined);
  const isShownRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [arrowOffset, setArrowOffset] = useState<number | undefined>();

  const anchorName = `--tooltip-${id.replaceAll(':', '')}`;

  const handleShow = () => {
    clearTimeout(hideTimeoutRef.current);
    if (!isShownRef.current) {
      tooltipRef.current?.showPopover();
      isShownRef.current = true;
    }
    requestAnimationFrame(() => {
      setIsVisible(true);
      if (!triggerRef.current || !tooltipRef.current) {
        return;
      }

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const isVertical = placement === 'top' || placement === 'bottom';
      const offset = getArrowOffset({
        placement,
        tooltipStart: isVertical ? tooltipRect.left : tooltipRect.top,
        triggerCenter: isVertical
          ? triggerRect.left + triggerRect.width / 2
          : triggerRect.top + triggerRect.height / 2,
      });
      setArrowOffset(offset);
    });
  };

  const handleHide = () => {
    setIsVisible(false);
    if (isOpen) return;

    clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = globalThis.setTimeout(() => {
      if (!isShownRef.current) return;

      tooltipRef.current?.hidePopover();
      isShownRef.current = false;
    }, TRANSITION_DURATION_MS);
  };

  const onOpen = useEffectEvent(handleShow);
  const onClose = useEffectEvent(handleHide);

  useEffect(() => {
    if (!isOpen) return;

    onOpen();

    return () => {
      onClose();
    };
  }, [isOpen]);

  return (
    <>
      <TooltipTrigger
        anchorName={anchorName}
        id={id}
        isChildInteractive={isChildInteractive}
        isPassive={isOpen !== undefined}
        onHide={handleHide}
        onShow={handleShow}
        ref={triggerRef}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        anchorName={anchorName}
        arrowOffset={arrowOffset}
        customStylex={customStylex}
        id={id}
        isAriaHidden={isOpen !== undefined}
        isVisible={isVisible || isOpen === true}
        placement={placement}
        ref={tooltipRef}
      >
        {content}
      </TooltipContent>
    </>
  );
};
