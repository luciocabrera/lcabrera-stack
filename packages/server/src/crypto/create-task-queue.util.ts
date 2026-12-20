/**
 * A finished task hands its place straight to the longest-waiting one, so a newcomer
 * can never overtake the line and a failed task still gives its place up.
 */

import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';

type CreateTaskQueueArgs = {
  readonly maxRunning: number;
  readonly maxWaiting: number;
};

export const createTaskQueue = ({
  maxRunning,
  maxWaiting,
}: CreateTaskQueueArgs) => {
  const places = { taken: 0 };
  const waiting: (() => void)[] = [];

  const takePlace = async () => {
    if (places.taken < maxRunning) {
      places.taken += 1;
      return;
    }
    if (waiting.length >= maxWaiting) {
      throw new LoginQueueFullError();
    }
    await new Promise<void>((resolve) => {
      waiting.push(resolve);
    });
  };

  const passPlaceOn = () => {
    const next = waiting.shift();
    if (next === undefined) {
      places.taken -= 1;
      return;
    }
    next();
  };

  return async <TResult>(task: () => Promise<TResult>) => {
    await takePlace();
    try {
      return await task();
    } finally {
      passPlaceOn();
    }
  };
};
