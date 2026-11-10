import { daysBetween } from "../calendar";
import { BACKUP_REMINDER_DAYS } from "../constants";
import { validateLocalDate } from "../progression/validate";
import type { BackupReminder, BackupReminderInput } from "../types";

/** The reminder to show on Today, or null when the last backup is recent enough. */
export function backupReminder({
  lastBackupOn,
  firstProgramStart,
  today,
}: BackupReminderInput): BackupReminder | null {
  validateLocalDate(today);
  if (lastBackupOn !== null) validateLocalDate(lastBackupOn);
  if (firstProgramStart === null) return null;
  validateLocalDate(firstProgramStart);
  // Without any backup, the history at risk starts on the first Day 1 of this device.
  const reference = lastBackupOn ?? firstProgramStart;
  const daysSince = daysBetween(reference, today);
  return daysSince > BACKUP_REMINDER_DAYS ? { lastBackupOn, daysSince } : null;
}
