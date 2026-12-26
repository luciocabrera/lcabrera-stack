import type { KeyboardEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { useClickOutside } from '#ui/hooks/useClickOutside.hook';

import type { AgendaEventDetailsProps } from './AgendaEventDetails.types';

export const AgendaEventDetails = ({
  anchor,
  children,
  label,
  onClose,
}: AgendaEventDetailsProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  const close = () => {
    onClose();
    anchor.focus();
  };

  const handleClickOutside = () => {
    close();
    globalThis.setTimeout(() => {
      if (globalThis.document.activeElement === globalThis.document.body) {
        anchor.focus();
      }
    }, 0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Escape') return;

    event.preventDefault();
    close();
  };

  useClickOutside({ onClickOutside: handleClickOutside, ref });

  useEffect(() => {
    const popover = ref.current;

    popover?.showPopover({ source: anchor });
    popover?.focus();

    return () => {
      popover?.hidePopover();
    };
  }, [anchor]);

  return (
    <dialog
      aria-label={label}
      onKeyDown={handleKeyDown}
      popover='manual'
      ref={ref}
      tabIndex={-1}
      {...stylex.props(agendaStyles.details)}
    >
      {children}
    </dialog>
  );
};
