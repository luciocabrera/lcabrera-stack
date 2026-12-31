import type { FocusEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';
import { Form as RouterForm, useFetcher } from 'react-router';

import { ConfirmDialog } from '#ui/components/ConfirmDialog';
import {
  useGetFormId,
  useGetFormSubmission,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { FormFields } from '#ui/components/Form/FormFields/FormFields.component';
import { FormFooter } from '#ui/components/Form/FormFooter';
import { FormLeaveGuard } from '#ui/components/Form/FormLeaveGuard/FormLeaveGuard.component';
import { getVisibleBottom } from '#ui/components/Form/utils/getVisibleBottom.util';

import type { FormBodyProps } from './FormBody.types';

import { styles } from './FormBody.stylex';
import { useConfirmSubmit } from './useConfirmSubmit.hook';
import { useFooterBlockSize } from './useFooterBlockSize.hook';
import { useIsFormEndBelowFold } from './useIsFormEndBelowFold.hook';
import { useSyncIsFormSubmitting } from './useSyncIsFormSubmitting.hook';
import { useTakeSavedValues } from './useTakeSavedValues.hook';

const FLOATING_LAYER = '[popover], dialog';

const TAB_PANEL = '[role="tabpanel"]';

export const FormBody = ({
  action,
  children,
  initialValues,
  isFooterPinned = true,
  method = 'post',
}: FormBodyProps) => {
  const formId = useGetFormId();
  const submission = useGetFormSubmission();
  const handleSend = useTakeSavedValues(initialValues);
  const { asked, closeDialog, handleConfirm, handleSubmit } =
    useConfirmSubmit(handleSend);
  const fetcher = useFetcher({ key: formId });
  const {
    blockSize: footerBlockSize,
    footer,
    ref: attachFooter,
  } = useFooterBlockSize();
  const endRef = useRef<HTMLDivElement>(null);
  const isEndBelowFold = useIsFormEndBelowFold({ endRef });
  const isPinned = isFooterPinned && isEndBelowFold;

  useSyncIsFormSubmitting();

  const FormComponent = submission === 'fetcher' ? fetcher.Form : RouterForm;

  const handleFocus = ({
    currentTarget,
    target,
  }: FocusEvent<HTMLFormElement>) => {
    if (!isPinned || target.matches(TAB_PANEL)) return;

    const floatingLayer = target.closest(FLOATING_LAYER);

    if (floatingLayer && currentTarget.contains(floatingLayer)) return;

    requestAnimationFrame(() => {
      if (
        !footer?.isConnected ||
        footer.compareDocumentPosition(target) !==
          Node.DOCUMENT_POSITION_PRECEDING
      ) {
        return;
      }

      if (
        getVisibleBottom({ boundary: currentTarget, element: target }) >
        footer.getBoundingClientRect().top
      ) {
        target.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
    });
  };

  return (
    <FormComponent
      action={action}
      method={method}
      noValidate
      onFocus={handleFocus}
      onSubmit={handleSubmit}
      {...stylex.props(
        styles.form,
        styles.footerBlockSize(`${footerBlockSize}px`),
        isPinned && styles.pinnedFooter,
      )}
    >
      <input name='formId' type='hidden' value={formId} />
      <FormFields />
      <FormFooter ref={attachFooter}>{children}</FormFooter>
      <div ref={endRef} />
      <FormLeaveGuard anchorRef={endRef} />
      {asked !== undefined && (
        <ConfirmDialog
          cancelLabel={asked.confirmation.cancelLabel}
          confirmLabel={asked.confirmation.confirmLabel}
          description={asked.confirmation.description}
          isOpen={asked.isOpen}
          onCancel={closeDialog}
          onConfirm={handleConfirm}
          title={asked.confirmation.title}
        />
      )}
    </FormComponent>
  );
};
