import type { RouteAnswer } from './test-helpers.types.ts';

type ToRouteFailuresArgs = {
  readonly answers: readonly RouteAnswer[];
  readonly open: readonly string[];
};

const REFUSED = 403;

export const toRouteFailures = ({ answers, open }: ToRouteFailuresArgs) =>
  answers
    .filter(({ path, status }) =>
      open.includes(path) ? status === REFUSED : status !== REFUSED,
    )
    .map(({ path, status }) =>
      open.includes(path)
        ? `${path} is open, and it answered ${String(REFUSED)}`
        : `${path} answered ${String(status)}, not ${String(REFUSED)}`,
    );
