export type DataErrorCode = "DB_OPEN_FAILED" | "DB_MIGRATION_FAILED" | "DB_WRITE_FAILED";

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
