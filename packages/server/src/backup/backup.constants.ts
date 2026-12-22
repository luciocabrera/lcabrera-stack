export const BACKUP_NAME_PATTERN =
  /(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z/;

export const DAY_MS = 86_400_000;

export const DEFAULT_CONFIRMATION_WORD = 'restore';

export const DEFAULT_SCHEMAS = ['public'] as const;

export const DUMP_FILE = 'database.sql';

export const DUMP_TAIL_BYTES = 1024;

export const DUMP_TRAILER = 'PostgreSQL database dump complete';

export const FOLDERS_DIRECTORY = 'folders';

export const PARTIAL_SUFFIX = '.partial';

export const BACKUP_COMMANDS = ['create', 'list', 'prune', 'restore'] as const;

export const DEFAULT_CONFIG_FILE = 'backup.config.json';

export const BACKUP_USAGE = `Usage: lcabrera-backup <command> [options]

Commands:
  create            Dump the database, copy the folders and prune old backups
  list              List the backups, oldest first
  prune             Remove the backups the retention no longer keeps
  restore [name]    Save the current state, then put back the named backup;
                    without a name, list the backups

Options:
  -c, --config <file>  The JSON configuration (default: backup.config.json)
  -y, --yes            Restore without asking for the confirmation word
  -h, --help           Show this help
`;
