import { isDataError } from "@/data/errors";
import { isEngineError } from "@/engine/errors";
import { isBackupFileError } from "@/features/backup/files/errors";
import { type ErrorCode, UNKNOWN_ERROR } from "@/i18n/errors";

export function toErrorCode(error: unknown): ErrorCode {
  if (isDataError(error) || isEngineError(error) || isBackupFileError(error)) return error.code;
  return UNKNOWN_ERROR;
}
