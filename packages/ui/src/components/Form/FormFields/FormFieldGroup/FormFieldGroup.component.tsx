import * as stylex from '@stylexjs/stylex';
import { useId, useState } from 'react';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { useGetAccessorToFocus } from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormFieldsRendererContext } from '#ui/components/Form/FormFields/contexts/FormFieldsRendererContext/useFormFieldsRendererContext.hook';
import { collectAccessors } from '#ui/components/Form/FormFields/utils/collectAccessors.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FormFieldGroupProps } from './FormFieldGroup.types';

import { styles } from './FormFieldGroup.stylex';
import { useGroupDescription } from './useGroupDescription.hook';

export const FormFieldGroup = <TValues extends Record<string, unknown>>({
  field,
}: FormFieldGroupProps<TValues>) => {
  const translations = useTranslations();
  const renderFields = useFormFieldsRendererContext();
  const bodyId = useId();
  const { descriptionId, groupProps, labelId } = useGroupDescription(field);
  const [isCollapsed, setIsCollapsed] = useState(
    Boolean(field.defaultCollapsed),
  );

  const accessorToFocus = useGetAccessorToFocus();
  const holdsFocusTarget =
    accessorToFocus !== undefined &&
    collectAccessors(field).includes(accessorToFocus);

  if (isCollapsed && holdsFocusTarget) {
    setIsCollapsed(false);
  }

  const isOpen = !field.collapsible || !isCollapsed;

  const handleToggle = () => {
    setIsCollapsed((previous) => !previous);
  };

  return (
    <div {...groupProps} {...stylex.props(styles.card)}>
      {Boolean(field.collapsible) && (
        <button
          aria-controls={bodyId}
          aria-expanded={isOpen}
          aria-label={field.label ? undefined : translations.form.toggleSection}
          onClick={handleToggle}
          type='button'
          {...stylex.props(
            styles.header,
            styles.headerButton,
            isOpen && styles.headerOpen,
          )}
        >
          <span id={labelId} {...stylex.props(styles.label)}>
            {field.label}
          </span>
          <span
            {...stylex.props(styles.caret, !isOpen && styles.caretCollapsed)}
          />
        </button>
      )}
      {!field.collapsible && Boolean(field.label) && (
        <div {...stylex.props(styles.header, styles.headerOpen)}>
          <span id={labelId} {...stylex.props(styles.label)}>
            {field.label}
          </span>
        </div>
      )}
      <div
        hidden={!isOpen}
        id={bodyId}
        {...stylex.props(styles.body, !isOpen && styles.bodyHidden)}
      >
        {descriptionId !== undefined && (
          <div id={descriptionId} {...stylex.props(styles.description)}>
            {field.description}
          </div>
        )}
        {renderFields(
          field.fields as readonly FieldNode<Record<string, unknown>>[],
        )}
      </div>
    </div>
  );
};
