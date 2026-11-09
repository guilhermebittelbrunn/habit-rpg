import { isDataError } from "@/data/errors";
import { type ErrorCode, UNKNOWN_ERROR } from "@/i18n/errors";

export function toErrorCode(error: unknown): ErrorCode {
  return isDataError(error) ? error.code : UNKNOWN_ERROR;
}
