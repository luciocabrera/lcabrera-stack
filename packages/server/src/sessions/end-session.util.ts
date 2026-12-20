import type { SessionTable, SessionToken } from './sessions.types.ts';

import { deleteRows } from '../db/delete-rows.util.ts';
import { isSessionToken } from './is-session-token.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

type EndSessionArgs = SessionTable & {
  readonly token: SessionToken;
};

export const endSession = async ({ token, ...target }: EndSessionArgs) => {
  if (!isSessionToken(token)) {
    return;
  }

  await deleteRows({
    ...target,
    filters: [
      { column: 'token_hash', operator: 'eq', value: toTokenHash(token) },
    ],
    returning: [],
  });
};
