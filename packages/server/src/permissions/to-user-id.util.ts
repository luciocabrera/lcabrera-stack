import { z } from 'zod';

const userIdSchema = z.guid();

export const toUserId = (userId: string) => {
  if (!userIdSchema.safeParse(userId).success) {
    throw new RangeError('userId must be a uuid.');
  }

  return userId.toLowerCase();
};
