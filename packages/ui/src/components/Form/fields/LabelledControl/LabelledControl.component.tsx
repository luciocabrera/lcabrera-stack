import * as stylex from '@stylexjs/stylex';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { Text } from '#ui/components/Text';

import type { LabelledControlProps } from './LabelledControl.types';

export const LabelledControl = ({
  children,
  controlId,
  label,
}: LabelledControlProps) => {
  if (label === undefined) return children;

  return (
    <div {...stylex.props(formInputStyles.field)}>
      <Text as='label' htmlFor={controlId} size='sm' weight='medium'>
        {label}
      </Text>
      {children}
    </div>
  );
};
