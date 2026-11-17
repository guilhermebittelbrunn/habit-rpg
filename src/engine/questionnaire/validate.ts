import { EngineError, type InvalidAnswerReason, isEngineError } from "../errors";
import type { Answers, BodyMeasure, QuestionId } from "../types";
import type { BodyQuestion, MeasureRange, MultipleQuestion, Question } from "./questions";
import { visibleQuestions } from "./visibility";

function invalid(question: QuestionId, reason: InvalidAnswerReason): never {
  throw new EngineError("INVALID_ANSWERS", { question, reason });
}

function validateMultiple(question: MultipleQuestion, value: unknown): void {
  if (!Array.isArray(value)) invalid(question.id, "missing");
  const selected: unknown[] = value;
  if (selected.some((option) => typeof option !== "string" || !question.options.includes(option))) {
    invalid(question.id, "unknown_option");
  }
  if (new Set(selected).size !== selected.length) invalid(question.id, "duplicate");
  if (selected.length < question.minSelections) invalid(question.id, "too_few");
  if (question.maxSelections !== undefined && selected.length > question.maxSelections) {
    invalid(question.id, "too_many");
  }
  if (question.exclusiveOption && selected.includes(question.exclusiveOption) && selected.length > 1) {
    invalid(question.id, "exclusive_combined");
  }
}

function isMeasure(value: unknown, range: MeasureRange): boolean {
  return typeof value === "number" && Number.isInteger(value) && value >= range.min && value <= range.max;
}

/** An empty field is valid: height and weight are optional. */
export function isBodyMeasureValid(
  question: BodyQuestion,
  field: BodyMeasure,
  value: number | null,
): boolean {
  return value === null || isMeasure(value, field === "heightCm" ? question.height : question.weight);
}

function validateBody(question: BodyQuestion, value: unknown): void {
  if (typeof value !== "object" || value === null || Array.isArray(value)) invalid(question.id, "missing");
  const answer = value as Record<string, unknown>;
  if (answer.activity === undefined) invalid(question.id, "missing");
  if (typeof answer.activity !== "string" || !question.options.includes(answer.activity)) {
    invalid(question.id, "unknown_option");
  }
  if (answer.heightCm !== undefined && !isMeasure(answer.heightCm, question.height)) {
    invalid(question.id, "out_of_range");
  }
  if (answer.weightKg !== undefined && !isMeasure(answer.weightKg, question.weight)) {
    invalid(question.id, "out_of_range");
  }
}

function validateQuestion(question: Question, value: unknown): void {
  if (value === undefined) invalid(question.id, "missing");
  switch (question.kind) {
    case "single":
      if (typeof value !== "string" || !question.options.includes(value)) {
        invalid(question.id, "unknown_option");
      }
      return;
    case "multiple":
      validateMultiple(question, value);
      return;
    case "scale":
      if (typeof value !== "number" || !Number.isInteger(value)) invalid(question.id, "out_of_range");
      if (value < question.min || value > question.max) invalid(question.id, "out_of_range");
      return;
    case "body":
      validateBody(question, value);
      return;
  }
}

/** Same rule `validateAnswers` applies, for one question: the gate of the questionnaire's Continue button. */
export function isAnswerValid(question: Question, value: unknown): boolean {
  try {
    validateQuestion(question, value);
    return true;
  } catch (error) {
    if (isEngineError(error)) return false;
    throw error;
  }
}

/** Answers to hidden questions are ignored here; `pruneHiddenAnswers` drops them. */
export function validateAnswers(answers: Answers): void {
  for (const question of visibleQuestions(answers)) {
    validateQuestion(question, answers[question.id]);
  }
}
