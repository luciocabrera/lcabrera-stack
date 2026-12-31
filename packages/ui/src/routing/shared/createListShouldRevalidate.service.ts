import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { shouldRevalidatePersistCookieAction } from '../actions/shouldRevalidatePersistCookieAction.util';

export type CreateListShouldRevalidateArgs = {
  /** The params in the list's own path, such as `shopId` in `/shops/:shopId/orders`. None by default. */
  readonly listParams?: readonly string[];
};

type PendingLoad = {
  readonly from: string;
  readonly to: string;
};

const isPrefetch = (args: ShouldRevalidateFunctionArgs) =>
  !('actionStatus' in args);

const isAfterSubmission = ({ formMethod }: ShouldRevalidateFunctionArgs) =>
  formMethod !== undefined;

export const createListShouldRevalidate = ({
  listParams = [],
}: CreateListShouldRevalidateArgs = {}) => {
  const firstAnswers = new WeakMap<URL, boolean>();
  let hasLostSubmission = false;
  let loadAfterSubmission: PendingLoad | undefined;

  const isLoadOwed = ({
    currentParams,
    currentUrl,
    defaultShouldRevalidate,
    nextParams,
    nextUrl,
  }: ShouldRevalidateFunctionArgs) =>
    defaultShouldRevalidate &&
    currentUrl.search === nextUrl.search &&
    currentUrl.pathname !== nextUrl.pathname &&
    listParams.every((name) => currentParams[name] === nextParams[name]);

  const noteNavigation = (args: ShouldRevalidateFunctionArgs) => {
    const from = args.currentUrl.href;
    const isLoadCutOff =
      loadAfterSubmission?.from === from && loadAfterSubmission.to !== from;

    if (!isLoadCutOff && !isAfterSubmission(args) && isLoadOwed(args)) {
      hasLostSubmission = true;
    }

    loadAfterSubmission =
      isLoadCutOff || isAfterSubmission(args)
        ? { from, to: args.nextUrl.href }
        : undefined;
  };

  return (args: ShouldRevalidateFunctionArgs) => {
    const { currentUrl, defaultShouldRevalidate, nextUrl } = args;

    if (isPrefetch(args)) {
      return (
        defaultShouldRevalidate &&
        (hasLostSubmission || currentUrl.search !== nextUrl.search)
      );
    }

    if (!firstAnswers.has(nextUrl)) {
      noteNavigation(args);
      firstAnswers.set(
        nextUrl,
        defaultShouldRevalidate || isAfterSubmission(args),
      );
    }

    const isLoadNeeded =
      hasLostSubmission || firstAnswers.get(nextUrl) === true;

    return isLoadNeeded && shouldRevalidatePersistCookieAction(args);
  };
};
