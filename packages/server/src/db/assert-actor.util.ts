import { z } from 'zod';

import type { Actor } from './db.types.ts';

const actorSchema = z.union([
  z.object({ id: z.guid(), kind: z.literal('user') }),
  z.object({
    id: z.string().min(1),
    kind: z.enum(['script', 'system', 'visitor']),
  }),
]);

type AssertActorArgs = {
  readonly actor: Actor;
};

export const assertActor = ({ actor }: AssertActorArgs) => {
  if (!actorSchema.safeParse(actor).success) {
    throw new RangeError(
      'actor must have a kind of user, visitor, script or system and a non-empty id, and a user must have a uuid id.',
    );
  }
};
