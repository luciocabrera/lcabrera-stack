import type { SessionTable, SessionUserId } from './sessions.types.ts';

import { deleteRows } from '../db/delete-rows.util.ts';

type EndUserSessionsArgs = SessionTable & {
  readonly userId: SessionUserId;
};

export const endUserSessions = async ({
  userId,
  ...target
}: EndUserSessionsArgs) => {
  await deleteRows({
    ...target,
    filters: [{ column: 'user_id', operator: 'eq', value: userId }],
    returning: [],
  });
};
