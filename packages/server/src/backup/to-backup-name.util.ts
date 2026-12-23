export const toBackupName = (date: Date) =>
  date.toISOString().replaceAll(':', '-').replace('.', '-');
