import type { DataRouter } from 'react-router';

import { createHeldChoices } from './createHeldChoices.service';

const choicesByRouter = new WeakMap<
  DataRouter,
  ReturnType<typeof createHeldChoices>
>();

export const getHeldChoices = (router: DataRouter) => {
  const existing = choicesByRouter.get(router);

  if (existing) {
    return existing;
  }

  const created = createHeldChoices(router);

  choicesByRouter.set(router, created);

  return created;
};
