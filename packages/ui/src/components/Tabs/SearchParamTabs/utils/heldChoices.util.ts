import type { DataRouter } from 'react-router';

import type { SearchParamUpdate } from '#ui/routing/actions/applySearchParamUpdates.util';

import { waitForSubmission } from './waitForSubmission.util';

type ChoiceArgs = {
  readonly router: DataRouter;
  readonly update: SearchParamUpdate;
  readonly write: (updates: readonly SearchParamUpdate[]) => Promise<void>;
};

type Hold = {
  readonly done: Promise<void>;
  readonly updates: readonly SearchParamUpdate[];
  readonly writing?: Promise<void>;
};

const holds = new WeakMap<DataRouter, Hold>();

export const writeChoice = ({ router, update, write }: ChoiceArgs) => {
  const hold = holds.get(router);

  if (!hold) {
    void write([update]);

    return;
  }

  const writing = write([...hold.updates, update]);

  holds.set(router, { ...hold, updates: [], writing });
};

export const holdChoice = ({ router, update, write }: ChoiceArgs) => {
  const hold = holds.get(router);

  if (hold) {
    holds.set(router, { ...hold, updates: [...hold.updates, update] });

    return hold.done;
  }

  const writeWhenDone = async () => {
    const { isOnPageWithoutError } = await waitForSubmission(router);
    const last = holds.get(router);

    holds.delete(router);

    if (!last) {
      return;
    }

    await (isOnPageWithoutError && last.updates.length > 0
      ? write(last.updates)
      : last.writing);
  };

  const done = writeWhenDone();

  holds.set(router, { done, updates: [update] });

  return done;
};
