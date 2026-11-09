import type { QuestionId } from "./types";

export type EngineErrorCode = "INVALID_ANSWERS";

export type InvalidAnswerReason =
  | "missing"
  | "unknown_option"
  | "too_few"
  | "too_many"
  | "duplicate"
  | "exclusive_combined"
  | "out_of_range";

export interface EngineErrorDetails {
  question?: QuestionId;
  reason?: InvalidAnswerReason;
}

export class EngineError extends Error {
  constructor(
    readonly code: EngineErrorCode,
    readonly details?: EngineErrorDetails,
  ) {
    super(code);
    this.name = "EngineError";
  }
}

export function isEngineError(error: unknown): error is EngineError {
  return error instanceof EngineError;
}
