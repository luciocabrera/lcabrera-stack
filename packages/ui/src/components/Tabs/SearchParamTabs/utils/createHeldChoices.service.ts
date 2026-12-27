import type { DataRouter } from 'react-router';

import type { SearchParamUpdate } from '#ui/routing/actions/applySearchParamUpdates.util';

import { waitForSubmission } from './waitForSubmission.service';

type ChoiceArgs = {
  readonly update: SearchParamUpdate;
  readonly write: (updates: readonly SearchParamUpdate[]) => Promise<void>;
};

type Hold = {
  readonly done: Promise<void>;
  readonly updates: readonly SearchParamUpdate[];
  readonly writing?: Promise<void>;
};

export const createHeldChoices = (
  router: Pick<DataRouter, 'state' | 'subscribe'>,
) => {
  let current: Hold | undefined;

  const writeWhenDone = async (write: ChoiceArgs['write']) => {
    const { hasLanded } = await waitForSubmission(router);
    const last = current;

    current = undefined;

    if (!last) {
      return;
    }

    if (hasLanded) {
      await write(last.updates);
    }

    await last.writing;
  };

  return {
    hold: ({ update, write }: ChoiceArgs) => {
      current = current
        ? { ...current, updates: [...current.updates, update] }
        : { done: writeWhenDone(write), updates: [update] };

      return current.done;
    },
    write: ({ update, write }: ChoiceArgs) => {
      if (!current) {
        void write([update]);

        return;
      }

      const writing = write([...current.updates, update]);

      current = { ...current, updates: [], writing };
    },
  };
};
