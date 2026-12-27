import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ActivityListChangeContentProps } from './ActivityListChange.types';

import { ActivityListValue } from '../ActivityListValue/ActivityListValue.component';

export const ActivityListChangeContent = ({
  change,
}: ActivityListChangeContentProps) => {
  const { activity } = useTranslations();

  if ('note' in change) return change.note;
  if ('value' in change) return <ActivityListValue value={change.value} />;

  return (
    <>
      <ActivityListValue
        isReplaced
        label={activity.oldValue}
        value={change.oldValue}
      />
      <span aria-hidden>→</span>
      <ActivityListValue label={activity.newValue} value={change.newValue} />
    </>
  );
};
