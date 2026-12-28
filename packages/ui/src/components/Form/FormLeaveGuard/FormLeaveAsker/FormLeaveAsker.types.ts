import type { TStore } from '#ui/hooks/useStore.hook';

import type { FormLeaveState } from '../FormLeaveGuard.types';

export type FormLeaveAskerProps = {
  readonly store: TStore<FormLeaveState>;
};
