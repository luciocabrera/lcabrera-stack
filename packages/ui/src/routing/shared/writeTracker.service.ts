/**
 * Follows every write the page sends. It listens to the router itself, because
 * a render can skip a short one, and it never stops, because a write can
 * outlast the page that sent it.
 */

import type {
  DataRouter,
  Fetcher,
  Navigation,
  RouterState,
} from 'react-router';

import { isWriteSubmission } from './isWriteSubmission.util';

type StateChange = {
  readonly next: RouterState;
  readonly previous: RouterState;
};

type Submission = Fetcher | Navigation;

type SubmissionPair = {
  readonly next: Submission;
  readonly previous: Submission;
};

type WriteTracker = {
  readonly readStatus: () => 'lost' | 'pending' | 'settled';
  readonly router: DataRouter;
};

const SUBMISSION_FIELDS = ['formAction', 'formData', 'json', 'text'] as const;

const isActiveWrite = (submission: Submission) =>
  submission.state !== 'idle' && isWriteSubmission(submission);

const isSameSubmission = ({ next, previous }: SubmissionPair) =>
  SUBMISSION_FIELDS.every((field) => next[field] === previous[field]);

const copyState = (state: RouterState): RouterState => ({
  ...state,
  fetchers: new Map(state.fetchers),
});

const isNavigationAnswered = ({ next, previous }: StateChange) => {
  if (
    next.navigation.state !== 'loading' ||
    !isSameSubmission({ next: next.navigation, previous: previous.navigation })
  ) {
    return false;
  }

  if (next.navigation.location === previous.navigation.location) {
    return next.actionData !== previous.actionData;
  }

  return [...previous.fetchers].every(([, { state }]) => state !== 'loading');
};

const hasLostNavigation = ({ next, previous }: StateChange) =>
  previous.navigation.state === 'submitting' &&
  isWriteSubmission(previous.navigation) &&
  next.navigation !== previous.navigation &&
  !isNavigationAnswered({ next, previous });

const hasLostFetcher = ({ next, previous }: StateChange) =>
  [...previous.fetchers].some(([key, fetcher]) => {
    const current = next.fetchers.get(key);

    if (current === fetcher || !isActiveWrite(fetcher)) return false;

    if (fetcher.state === 'loading') {
      return next.loaderData === previous.loaderData;
    }

    return (
      current?.state !== 'loading' ||
      !isSameSubmission({ next: current, previous: fetcher })
    );
  });

const hasUnfinishedLoad = (state: RouterState) =>
  isActiveWrite(state.navigation) ||
  [...state.fetchers].some(([, fetcher]) => isActiveWrite(fetcher)) ||
  state.revalidation === 'loading' ||
  Boolean(state.errors);

const createWriteTracker = (router: DataRouter): WriteTracker => {
  let previous = copyState(router.state);
  let hasLostWrite = false;

  router.subscribe((next) => {
    hasLostWrite ||=
      hasLostNavigation({ next, previous }) ||
      hasLostFetcher({ next, previous });
    previous = copyState(next);
  });

  return {
    readStatus: () => {
      if (hasLostWrite) return 'lost';

      return hasUnfinishedLoad(previous) ? 'pending' : 'settled';
    },
    router,
  };
};

const active: { tracker: undefined | WriteTracker } = { tracker: undefined };

export const startWriteTracker = (router: DataRouter) => {
  if (active.tracker?.router === router) return;

  active.tracker = createWriteTracker(router);
};

export const readWriteStatus = () => active.tracker?.readStatus() ?? 'unknown';
