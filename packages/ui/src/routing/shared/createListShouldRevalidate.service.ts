import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';

const isPrefetch = (args: ShouldRevalidateFunctionArgs) =>
  !('actionStatus' in args);

export const createListShouldRevalidate = () => {
  const firstAnswers = new WeakMap<URL, boolean>();

  return (args: ShouldRevalidateFunctionArgs) => {
    const { currentUrl, defaultShouldRevalidate, nextUrl } = args;

    if (isPrefetch(args)) {
      return defaultShouldRevalidate && currentUrl.search !== nextUrl.search;
    }

    const isLoadNeeded = firstAnswers.get(nextUrl) ?? defaultShouldRevalidate;

    firstAnswers.set(nextUrl, isLoadNeeded);

    return isLoadNeeded && shouldRevalidatePersistCookieAction(args);
  };
};
