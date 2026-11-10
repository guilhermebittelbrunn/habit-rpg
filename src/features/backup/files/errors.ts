export type BackupFileErrorCode = "BACKUP_EXPORT_FAILED" | "BACKUP_READ_FAILED";

export class BackupFileError extends Error {
  constructor(
    readonly code: BackupFileErrorCode,
    options?: { cause?: unknown },
  ) {
    super(code, options);
    this.name = "BackupFileError";
  }
}

export function isBackupFileError(error: unknown): error is BackupFileError {
  return error instanceof BackupFileError;
}
