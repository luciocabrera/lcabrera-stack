type ToBackupListingArgs = {
  readonly directory: string;
  readonly names: readonly string[];
};

export const toBackupListing = ({ directory, names }: ToBackupListingArgs) =>
  names.length === 0 ? [`There are no backups in ${directory}.`] : names;
