import { ActivityList } from '@lcabrera/ui/components/ActivityList';
import { formatDate } from '@lcabrera/utils/formatters/format-date.util';

import { ShowcaseSection } from '../ShowcaseSection';
import { ACTIVITY_ENTRIES } from './ActivityListSection.constants';

const formatDateTime = (at: string) =>
  formatDate({
    locale: 'en-GB',
    preset: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
    value: at,
  });

export const ActivityListSection = () => (
  <ShowcaseSection title='Activity list'>
    <ActivityList
      aria-label='Activity'
      entries={ACTIVITY_ENTRIES}
      formatDateTime={formatDateTime}
    />
  </ShowcaseSection>
);
