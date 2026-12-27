import * as stylex from '@stylexjs/stylex';

import { styles } from '#ui/components/Form/fields/ColorField/ColorField.stylex';
import { getReadableTextColor } from '#ui/utils/contrast/getReadableTextColor.util';

import type { ColorPreviewProps } from './ColorPreview.types';

export const ColorPreview = ({ color, text }: ColorPreviewProps) => {
  const textColor = getReadableTextColor(color);

  if (textColor === undefined) return;

  return (
    <span
      aria-hidden='true'
      {...stylex.props(styles.preview, styles.previewColors(color, textColor))}
    >
      {text}
    </span>
  );
};
