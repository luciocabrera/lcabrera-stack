import * as stylex from '@stylexjs/stylex';
import { useEffect, useEffectEvent, useId, useRef } from 'react';

import { AppBackground } from '#ui/components/AppBackground';
import { AppDotted } from '#ui/components/AppDotted';
import { Button } from '#ui/components/Button';
import { MenuCloseIcon } from '#ui/components/Icons';
import { Title } from '#ui/components/Title';
import { ICON_SIZE_MD } from '#ui/design-system/constants/iconSizes.constants';
import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';
import { useHasOverflowed } from '#ui/hooks/useHasOverflowed.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ModalProps } from './Modal.types';

import { useModalEscape } from './hooks/useModalEscape.hook';
import { modalStyles } from './Modal.stylex';

export const Modal = ({
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  bodyStylex,
  children,
  customStylex,
  footer,
  initialFocusRef,
  isOpen,
  onClose,
  title,
}: ModalProps) => {
  const translations = useTranslations();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const hasOverflowed = useHasOverflowed({ ref: bodyRef });
  const titleId = useId();
  const hasTitle = Boolean(title);
  const label = hasTitle ? undefined : ariaLabel;
  const labelledBy = hasTitle ? titleId : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
        initialFocusRef?.current?.focus();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [initialFocusRef, isOpen]);

  useModalEscape({ dialogRef, isOpen, onClose });

  const onCancel = useEffectEvent((event: Event) => {
    if (event.target !== dialogRef.current) return;

    event.preventDefault();
    onClose();
  });

  const onNativeClose = useEffectEvent(() => {
    if (!isOpen) return;

    dialogRef.current?.showModal();
    onClose();
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      onCancel(event);
    };
    const handleClose = () => {
      onNativeClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, []);

  return (
    <dialog
      aria-describedby={ariaDescribedBy}
      aria-label={label}
      aria-labelledby={labelledBy}
      ref={dialogRef}
      {...stylex.props(surfaceStyles.glass, modalStyles.dialog, customStylex)}
    >
      <AppBackground shouldFillViewport={false}>
        <AppDotted>
          {hasTitle && (
            <Title
              actions={
                <Button
                  aria-label={translations.common.close}
                  icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
                  onClick={onClose}
                  size='mini'
                  variant='ghost'
                />
              }
            >
              <span id={titleId}>{title}</span>
            </Title>
          )}
          <div
            ref={bodyRef}
            {...(hasOverflowed && {
              'aria-label': label,
              'aria-labelledby': labelledBy,
              role: 'group',
              tabIndex: 0,
            })}
            {...stylex.props(modalStyles.body, bodyStylex)}
          >
            {children}
          </div>
          {Boolean(footer) && (
            <div {...stylex.props(modalStyles.footer)}>{footer}</div>
          )}
        </AppDotted>
      </AppBackground>
    </dialog>
  );
};
