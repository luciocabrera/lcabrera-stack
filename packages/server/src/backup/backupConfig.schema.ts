import { z } from 'zod';

const textSchema = z.string().min(1);

const commandSchema = z.tuple([textSchema], textSchema);

const textListSchema = z.array(z.string());

const connectionSchema = z.strictObject({
  database: z.string(),
  host: z.string().optional(),
  password: z.string().optional(),
  port: z.string().optional(),
  user: z.string().optional(),
});

const folderSchema = z.strictObject({ name: z.string(), path: textSchema });

const hooksSchema = z.strictObject({
  afterBackup: commandSchema.optional(),
  afterRestore: commandSchema.optional(),
  beforeBackup: commandSchema.optional(),
  beforeRestore: commandSchema.optional(),
});

const retentionSchema = z.union([
  z.strictObject({ count: z.number() }),
  z.strictObject({ maxAgeDays: z.number() }),
]);

const localRunnerSchema = z.strictObject({
  binDirectory: textSchema.optional(),
  kind: z.literal('local'),
});

const composeRunnerSchema = z.strictObject({
  composeFile: textSchema.optional(),
  kind: z.literal('compose'),
  service: z.string(),
});

const runnerSchema = z.discriminatedUnion('kind', [
  localRunnerSchema,
  composeRunnerSchema,
]);

export const backupConfigSchema = z.strictObject({
  confirmationWord: z.string().optional(),
  connection: connectionSchema,
  directory: textSchema,
  dumpFlags: textListSchema.optional(),
  folders: z.array(folderSchema).optional(),
  hooks: hooksSchema.optional(),
  retention: retentionSchema.optional(),
  runner: runnerSchema.optional(),
  schemas: textListSchema.optional(),
});

export type BackupConfig = z.infer<typeof backupConfigSchema>;
