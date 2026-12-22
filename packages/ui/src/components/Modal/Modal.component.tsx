import * as stylex from '@stylexjs/stylex';
import { useEffect, useId, useRef } from 'react';

import { AppBackground } from '#ui/components/AppBackground';
import { AppDotted } from '#ui/components/AppDotted';
import { Button } from '#ui/components/Button';
import { MenuCloseIcon } from '#ui/components/Icons';
import { Title } from '#ui/components/Title';
import { ICON_SIZE_MD } from '#ui/design-system/constants/iconSizes.constants';
import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ModalProps } from './Modal.types';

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
  const titleId = useId();
  const hasTitle = Boolean(title);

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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  return (
    <dialog
      aria-describedby={ariaDescribedBy}
      aria-label={hasTitle ? undefined : ariaLabel}
      aria-labelledby={hasTitle ? titleId : undefined}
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
          <div {...stylex.props(modalStyles.body, bodyStylex)}>{children}</div>
          {Boolean(footer) && (
            <div {...stylex.props(modalStyles.footer)}>{footer}</div>
          )}
        </AppDotted>
      </AppBackground>
    </dialog>
  );
};
