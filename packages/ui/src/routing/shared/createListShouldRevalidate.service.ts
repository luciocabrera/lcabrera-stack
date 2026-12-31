import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';
import { isWriteSubmission } from './isWriteSubmission.util';
import { readWriteStatus } from './writeTracker.service';

const isPrefetch = (args: ShouldRevalidateFunctionArgs) =>
  !('actionStatus' in args);

export const createListShouldRevalidate = () => {
  const firstAnswers = new WeakMap<URL, boolean>();

  return (args: ShouldRevalidateFunctionArgs) => {
    const { currentUrl, defaultShouldRevalidate, nextUrl } = args;
    const writes = readWriteStatus();

    if (writes === 'lost' || writes === 'unknown') {
      return shouldRevalidatePersistCookieAction(args);
    }

    if (writes === 'pending' || isWriteSubmission(args)) return true;

    if (isPrefetch(args)) return currentUrl.search !== nextUrl.search;

    const isLoadNeeded = firstAnswers.get(nextUrl) ?? defaultShouldRevalidate;

    firstAnswers.set(nextUrl, isLoadNeeded);

    return isLoadNeeded && shouldRevalidatePersistCookieAction(args);
  };
};
