import * as stylex from '@stylexjs/stylex';

import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ActivityListValueProps } from './ActivityListValue.types';

import { activityListValueStyles } from './ActivityListValue.stylex';

export const ActivityListValue = ({
  isReplaced = false,
  label,
  value,
}: ActivityListValueProps) => {
  const { activity } = useTranslations();
  const isEmpty = (value ?? '') === '';

  return (
    <div
      {...stylex.props(
        activityListValueStyles.value,
        isReplaced && activityListValueStyles.replaced,
      )}
    >
      {label !== undefined && (
        <span {...stylex.props(accessibility.visuallyHidden)}>{label} </span>
      )}
      {isEmpty ? (
        <>
          <span aria-hidden>—</span>
          <span {...stylex.props(accessibility.visuallyHidden)}>
            {activity.emptyValue}
          </span>
        </>
      ) : (
        value
      )}
    </div>
  );
};
