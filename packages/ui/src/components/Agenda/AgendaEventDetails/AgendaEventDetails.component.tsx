import * as stylex from '@stylexjs/stylex';
import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { isOperableElement } from '#ui/components/Agenda/utils/isOperableElement.util';
import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { useClickOutside } from '#ui/hooks/useClickOutside.hook';
import { isFocusInOtherDialog } from '#ui/utils/isFocusInOtherDialog.util';

import type { AgendaEventDetailsProps } from './AgendaEventDetails.types';

export const AgendaEventDetails = ({
  anchor,
  children,
  label,
  onClose,
}: AgendaEventDetailsProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  const handleClickOutside = () => {
    onClose();

    const refocus = globalThis.setTimeout(() => {
      anchor.focus();
    }, 0);

    globalThis.document.addEventListener(
      'focusin',
      (event) => {
        if (isOperableElement(event.target)) globalThis.clearTimeout(refocus);
      },
      { capture: true, once: true },
    );
  };

  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      isFocusInOtherDialog(anchor)
    )
      return;

    event.preventDefault();
    onClose();
  });

  useClickOutside({ onClickOutside: handleClickOutside, ref });

  useLayoutEffect(() => {
    const popover = ref.current;

    return () => {
      if (popover?.contains(globalThis.document.activeElement)) anchor.focus();
    };
  }, [anchor]);

  useEffect(() => {
    const popover = ref.current;

    popover?.showPopover({ source: anchor });
    popover?.focus();

    return () => {
      if (popover?.isConnected) popover.hidePopover();
    };
  }, [anchor]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      onEscape(event);
    };

    globalThis.document.addEventListener('keydown', handleKeyDown);

    return () => {
      globalThis.document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <dialog
      aria-label={label}
      popover='manual'
      ref={ref}
      tabIndex={-1}
      {...stylex.props(agendaStyles.details, scrollRoom.bothEdges)}
    >
      {children}
    </dialog>
  );
};
