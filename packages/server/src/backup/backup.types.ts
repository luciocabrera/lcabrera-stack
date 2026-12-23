/**
 * The options a backup is taken and restored with, and the effects it reaches the world
 * through. Every effect is a dependency, so the steps can run against fakes as well as
 * against Node and a real Postgres.
 */

export type BackupDependencies = {
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly fileSystem: BackupFileSystem;
  readonly now: () => Date;
  readonly runProcess: RunProcess;
};

export type BackupFileSystem = {
  readonly copyDirectory: (args: CopyDirectoryArgs) => Promise<void>;
  /** Creates the folder and its parents, readable by the owner only. */
  readonly ensureDirectory: (path: string) => Promise<void>;
  readonly exists: (path: string) => Promise<boolean>;
  /** The names in a folder; none when it does not exist. */
  readonly listDirectory: (path: string) => Promise<readonly string[]>;
  readonly readTail: (args: ReadTailArgs) => Promise<string>;
  readonly readText: (path: string) => Promise<string>;
  /** Removes a file or a folder with its content; a missing one is not an error. */
  readonly remove: (path: string) => Promise<void>;
  readonly rename: (args: CopyDirectoryArgs) => Promise<void>;
};

export type BackupFolder = {
  /** Letters, digits, `-` and `_`; the folder's name inside a backup, so keep it once chosen. */
  readonly name: string;
  /** Absolute. Restore replaces its whole content. */
  readonly path: string;
};

export type BackupHookArgs = {
  readonly name: string;
};

export type BackupHooks = {
  readonly afterBackup?: (args: BackupHookArgs) => Promise<void> | void;
  readonly afterRestore?: (args: RestoreHookArgs) => Promise<void> | void;
  readonly beforeBackup?: () => Promise<void> | void;
  readonly beforeRestore?: (args: RestoreHookArgs) => Promise<void> | void;
};

export type BackupOptions = {
  /** The word a person types to allow a restore. Default `restore`. */
  readonly confirmationWord?: string;
  readonly connection: ConnectionVariables;
  /** Absolute. Each backup is a folder in it, named by its UTC time. */
  readonly directory: string;
  /** Long `pg_dump` flags, such as `--exclude-table-data=sessions`. Format, file and connection flags are refused. */
  readonly dumpFlags?: readonly string[];
  readonly folders?: readonly BackupFolder[];
  readonly hooks?: BackupHooks;
  /** Every backup is kept when omitted. */
  readonly retention?: BackupRetention;
  /** Default `{ kind: 'local' }`. */
  readonly runner?: PostgresRunner;
  /** Emptied before the dump is read back in. Default `['public']`. */
  readonly schemas?: readonly string[];
};

export type BackupRetention =
  | {
      /** Positive. Age is read from the backup's name. */
      readonly maxAgeDays: number;
    }
  | {
      /** Whole number from 1. The newest ones are kept. */
      readonly count: number;
    };

export type ConfirmRestoreArgs = {
  readonly name: string;
  readonly word: string;
};

export type ConnectionVariables = {
  /** The name of the environment variable holding the database name. */
  readonly database: string;
  readonly host?: string;
  /** Passed to the programs through the environment, never on their command line. */
  readonly password?: string;
  readonly port?: string;
  readonly user?: string;
};

export type CopyDirectoryArgs = {
  readonly from: string;
  readonly to: string;
};

export type PostgresRunner =
  | {
      /** `pg_dump` and `psql` from `PATH`, or from `binDirectory` when given. */
      readonly binDirectory?: string;
      readonly kind: 'local';
    }
  | {
      /** Passed as `docker compose --file`. */
      readonly composeFile?: string;
      readonly kind: 'compose';
      /** The Compose service the programs run in. */
      readonly service: string;
    };

export type ReadTailArgs = {
  readonly bytes: number;
  readonly path: string;
};

export type RestoreHookArgs = {
  readonly name: string;
  /** The backup of the state the restore replaced. */
  readonly savedAs: string;
};

export type RunProcess = (args: RunProcessArgs) => Promise<void>;

export type RunProcessArgs = {
  readonly args: readonly string[];
  readonly command: string;
  readonly cwd?: string;
  /** Added to the environment the process inherits. */
  readonly env: Readonly<Record<string, string>>;
  /** Read as the process's standard input. */
  readonly stdinFile?: string;
  /** Created, never overwritten, to receive the process's standard output. */
  readonly stdoutFile?: string;
};
