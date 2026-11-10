export type DataErrorCode =
  | "DB_OPEN_FAILED"
  | "DB_MIGRATION_FAILED"
  | "DB_WRITE_FAILED"
  | "BACKUP_NOT_JSON"
  | "BACKUP_INVALID"
  | "BACKUP_FROM_NEWER_APP";

export class DataError extends Error {
  constructor(
    readonly code: DataErrorCode,
    options?: { cause?: unknown },
  ) {
    super(code, options);
    this.name = "DataError";
  }
}

export function isDataError(error: unknown): error is DataError {
  return error instanceof DataError;
}
