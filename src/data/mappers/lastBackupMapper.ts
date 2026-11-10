/** The stored instant of the last backup; a value that is not a date counts as no backup. */
export function parseLastBackupAt(value: string | null): Date | null {
  if (value === null) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
