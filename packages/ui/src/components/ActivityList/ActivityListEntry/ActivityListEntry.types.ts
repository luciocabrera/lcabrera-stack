import type { ActivityListEntry } from '../ActivityList.types';

export type ActivityListEntryProps = {
  readonly dateTimeText: string;
  readonly entry: ActivityListEntry;
};
