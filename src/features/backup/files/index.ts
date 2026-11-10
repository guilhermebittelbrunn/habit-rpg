import { ExpoBackupFiles } from "./ExpoBackupFiles";
import type { BackupFiles } from "./types";

let files: BackupFiles | null = null;

export function getBackupFiles(): BackupFiles {
  files ??= new ExpoBackupFiles();
  return files;
}

export * from "./errors";
export type * from "./types";
