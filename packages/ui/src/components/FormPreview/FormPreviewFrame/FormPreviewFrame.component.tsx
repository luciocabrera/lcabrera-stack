import * as stylex from '@stylexjs/stylex';

import type { FormPreviewFrameProps } from './FormPreviewFrame.types';

import { styles } from '../FormPreview.stylex';

const submitForm = (form: HTMLFormElement | null) => {
  form?.submit();
};

export const FormPreviewFrame = ({
  action,
  fields,
  name,
  title,
  width,
}: FormPreviewFrameProps) => (
  <div {...stylex.props(styles.stage)}>
    <iframe
      name={name}
      title={title}
      {...stylex.props(
        styles.frame,
        width !== undefined && styles.frameWidth(`${String(width)}px`),
      )}
    />
    <form
      action={action}
      hidden
      key={JSON.stringify([action, fields])}
      method='post'
      ref={submitForm}
      target={name}
    >
      {fields.map((field) => (
        <input
          key={field.key}
          name={field.name}
          type='hidden'
          value={field.value}
        />
      ))}
    </form>
  </div>
);
