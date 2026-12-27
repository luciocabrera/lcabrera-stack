import { z } from 'zod';

const cursorSchema = z.tuple([
  z.iso.datetime({ precision: 6 }),
  z.string().regex(/^\d{1,19}$/),
  z.guid(),
]);

type AuditCursor = {
  readonly at: string;
  readonly id: string;
  readonly transactionId: string;
};

export const toAuditCursor = ({ at, id, transactionId }: AuditCursor) =>
  Buffer.from(JSON.stringify([at, transactionId, id])).toString('base64url');

const toJson = (cursor: string): unknown => {
  try {
    return JSON.parse(Buffer.from(cursor, 'base64url').toString());
  } catch {
    return undefined;
  }
};

export const parseAuditCursor = (cursor: string) => {
  const parsed = cursorSchema.safeParse(toJson(cursor));

  if (!parsed.success) {
    throw new RangeError('before must be a nextCursor from readAuditLog.');
  }

  const [at, transactionId, id] = parsed.data;

  return { at, id, transactionId };
};
