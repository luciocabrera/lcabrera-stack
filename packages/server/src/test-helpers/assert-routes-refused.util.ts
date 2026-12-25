import type { RouteAnswer } from './test-helpers.types.ts';

import { assertNoFailures } from './assert-no-failures.util.ts';
import { assertRouteList } from './assert-route-list.util.ts';
import { toRouteFailures } from './to-route-failures.util.ts';

type AssertRoutesRefusedArgs = {
  readonly handler: (request: Request) => Promise<Response> | Response;
  /** The headers that sign each request in as a person who holds no permission, such as a session cookie. */
  readonly headers: Readonly<Record<string, string>>;
  /** The paths such a person may still reach; each must also be in `paths`. */
  readonly open?: readonly string[];
  readonly paths: readonly string[];
};

const ORIGIN = 'http://localhost';

export const assertRoutesRefused = async ({
  handler,
  headers,
  open = [],
  paths,
}: AssertRoutesRefusedArgs) => {
  assertRouteList({ open, paths });

  const answers: RouteAnswer[] = [];

  for (const path of paths) {
    const response = await handler(
      new Request(new URL(path, ORIGIN), { headers }),
    );
    await response.body?.cancel();
    answers.push({ path, status: response.status });
  }

  assertNoFailures({
    failures: toRouteFailures({ answers, open }),
    title: 'A person who holds no permission is not refused everywhere:',
  });
};
