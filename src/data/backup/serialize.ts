import type { LocalDate } from "@/engine/types";
import { BACKUP_FILE_PREFIX, BACKUP_FILE_SUFFIX, type BackupDocument } from "./schema";

const JSON_INDENT = 2;

/** Indented so the file can be read in the Files app. */
export function serializeBackup(document: BackupDocument): string {
  return JSON.stringify(document, null, JSON_INDENT);
}

export function backupFileName(day: LocalDate): string {
  return `${BACKUP_FILE_PREFIX}${day}${BACKUP_FILE_SUFFIX}`;
}
