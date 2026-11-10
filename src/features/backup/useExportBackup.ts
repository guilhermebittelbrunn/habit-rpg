import { useState } from "react";
import { backupFileName, serializeBackup } from "@/data/backup";
import { openDatabase } from "@/data/openDatabase";
import { BackupRepository } from "@/data/repositories/BackupRepository";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import type { ErrorCode } from "@/i18n/errors";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { acquireBackupLock, releaseBackupLock } from "./backupLock";
import { getBackupFiles } from "./files";

export interface ExportBackup {
  isExporting: boolean;
  errorCode: ErrorCode | null;
  exportBackup(): Promise<void>;
}

/** Writes every table to a file and opens the share sheet; the last backup counts once the sheet closes without error. */
export function useExportBackup(onDone: () => void): ExportBackup {
  const [isExporting, setIsExporting] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);

  async function exportBackup(): Promise<void> {
    if (!acquireBackupLock()) return;
    setIsExporting(true);
    setErrorCode(null);
    try {
      const now = new Date();
      const db = await openDatabase();
      const document = await new BackupRepository(db).export(now);
      await getBackupFiles().share({
        name: backupFileName(toLocalDate(now)),
        text: serializeBackup(document),
      });
      await new SettingsRepository(db).set(SETTINGS_KEYS.lastBackupAt, now.toISOString(), now);
      onDone();
    } catch (error) {
      setErrorCode(toErrorCode(error));
    } finally {
      releaseBackupLock();
      setIsExporting(false);
    }
  }

  return { isExporting, errorCode, exportBackup };
}
