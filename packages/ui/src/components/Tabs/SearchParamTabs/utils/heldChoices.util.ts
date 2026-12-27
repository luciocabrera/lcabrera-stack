import type { DataRouter } from 'react-router';

import type { SearchParamUpdate } from '#ui/routing/actions/applySearchParamUpdates.util';

import { waitForSubmission } from './waitForSubmission.util';

type ChoiceArgs = {
  readonly router: DataRouter;
  readonly update: SearchParamUpdate;
  readonly write: (updates: readonly SearchParamUpdate[]) => Promise<void>;
};

type HeldChoices = {
  readonly updates: SearchParamUpdate[];
  writing: Promise<void> | undefined;
};

type Hold = {
  readonly done: Promise<void>;
  readonly held: HeldChoices;
};

const holds = new WeakMap<DataRouter, Hold>();

export const writeChoice = ({ router, update, write }: ChoiceArgs) => {
  const held = holds.get(router)?.held;

  if (!held) {
    void write([update]);

    return;
  }

  holds.delete(router);
  held.writing = write([...held.updates, update]);
};

export const holdChoice = ({ router, update, write }: ChoiceArgs) => {
  const hold = holds.get(router);

  if (hold) {
    hold.held.updates.push(update);

    return hold.done;
  }

  const held: HeldChoices = { updates: [update], writing: undefined };

  const writeWhenDone = async () => {
    const { isOnPageWithoutError } = await waitForSubmission(router);

    if (holds.get(router)?.held === held) {
      holds.delete(router);

      if (isOnPageWithoutError) {
        held.writing = write(held.updates);
      }
    }

    await held.writing;
  };

  const done = writeWhenDone();

  holds.set(router, { done, held });

  return done;
};
