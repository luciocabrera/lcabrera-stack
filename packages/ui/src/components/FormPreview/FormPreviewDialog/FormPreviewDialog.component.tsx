import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';

import { InfoBox } from '#ui/components/InfoBox';
import { Modal } from '#ui/components/Modal';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FormPreviewDialogProps } from './FormPreviewDialog.types';

import { styles } from '../FormPreview.stylex';
import { FormPreviewFooter } from '../FormPreviewFooter/FormPreviewFooter.component';
import { FormPreviewFrame } from '../FormPreviewFrame/FormPreviewFrame.component';
import { FormPreviewToggle } from '../FormPreviewToggle/FormPreviewToggle.component';
import { toPreviewFields } from '../utils/toPreviewFields.util';

const DEFAULT_FRAME_NAME = 'form-preview';
const DEFAULT_LANGUAGE_FIELD_NAME = 'preview-language';
const DEFAULT_PAGE_FIELD_NAME = 'preview-page';
const NONE: readonly never[] = [];

export const FormPreviewDialog = <
  TPage extends string,
  TLanguage extends string,
>({
  action,
  customStylex,
  errors = NONE,
  formData,
  formRef,
  frameName = DEFAULT_FRAME_NAME,
  getPath,
  labels,
  languageFieldName = DEFAULT_LANGUAGE_FIELD_NAME,
  languages = NONE,
  onClose,
  pageFieldName = DEFAULT_PAGE_FIELD_NAME,
  pages,
  renderErrors,
  saveChoices,
  screens = NONE,
  shouldCloseOnSave = false,
}: FormPreviewDialogProps<TPage, TLanguage>) => {
  const { formPreview } = useTranslations();
  const texts = { ...formPreview, ...labels };
  const [page, setPage] = useState(pages[0].value);
  const [language, setLanguage] = useState(languages[0]?.value);
  const [screen, setScreen] = useState(screens[0]?.value);
  const isValid = errors.length === 0;
  const hasClosedOnErrors = useRef(false);

  useEffect(
    () => () => {
      if (hasClosedOnErrors.current) formRef?.current?.showErrors();
    },
    [formRef],
  );

  const handleClose = () => {
    hasClosedOnErrors.current = !isValid;
    onClose();
  };

  return (
    <Modal
      bodyStylex={styles.body}
      customStylex={[styles.dialog, customStylex]}
      footer={
        <FormPreviewFooter
          action={action}
          formData={formData}
          keepEditingLabel={texts.keepEditing}
          onClose={handleClose}
          saveChoices={isValid ? (saveChoices ?? [{ label: texts.save }]) : []}
          shouldCloseOnSave={shouldCloseOnSave}
        />
      }
      isOpen
      onClose={handleClose}
      title={texts.title}
    >
      {isValid ? (
        <>
          <div {...stylex.props(styles.toggles)}>
            <FormPreviewToggle
              label={texts.page}
              onChange={setPage}
              options={pages}
              value={page}
            />
            {language !== undefined && (
              <FormPreviewToggle
                label={texts.language}
                onChange={setLanguage}
                options={languages}
                value={language}
              />
            )}
            {screen !== undefined && (
              <FormPreviewToggle
                label={texts.screen}
                onChange={setScreen}
                options={screens}
                value={screen}
              />
            )}
          </div>
          <FormPreviewFrame
            action={getPath({ language, page })}
            fields={toPreviewFields({
              formData,
              language,
              languageFieldName,
              page,
              pageFieldName,
            })}
            name={frameName}
            title={texts.frameTitle}
            width={screens.find((option) => option.value === screen)?.width}
          />
        </>
      ) : (
        (renderErrors?.(errors) ?? (
          <InfoBox role='alert' tone='warning'>
            {texts.errors}
            <ul {...stylex.props(styles.errors)}>
              {errors.map((message, index) => (
                <li key={`${String(index)}-${message}`}>{message}</li>
              ))}
            </ul>
          </InfoBox>
        ))
      )}
    </Modal>
  );
};
