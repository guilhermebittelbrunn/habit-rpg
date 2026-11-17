import type { QuestionId } from "./types";

export type EngineErrorCode =
  | "INVALID_ANSWERS"
  | "INVALID_PLAN_INPUT"
  | "INVALID_PROGRESS_INPUT"
  | "INVALID_REMINDER_INPUT";

export type InvalidAnswerReason =
  | "missing"
  | "unknown_option"
  | "too_few"
  | "too_many"
  | "duplicate"
  | "exclusive_combined"
  | "out_of_range"
  | "unknown_version";

export type InvalidPlanInputField = "startDate" | "medianWakeTime" | "selection" | "availableWeekdays";

export type InvalidProgressInputField =
  | "date"
  | "weekNumber"
  | "automaticity"
  | "liking"
  | "sleepHours"
  | "quest"
  | "amount"
  | "session";

export type InvalidReminderInputField = "today" | "nowMinutes" | "anchorTime";

export interface EngineErrorDetails {
  question?: QuestionId;
  reason?: InvalidAnswerReason;
  field?: InvalidPlanInputField | InvalidProgressInputField | InvalidReminderInputField;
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
