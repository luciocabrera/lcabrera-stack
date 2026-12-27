import type { ActivityListChange } from '../ActivityList.types';

export type ActivityListChangeContentProps = {
  readonly change: ActivityListChange;
};

export type ActivityListChangeProps = ActivityListChangeContentProps & {
  readonly isHidden: boolean;
};
