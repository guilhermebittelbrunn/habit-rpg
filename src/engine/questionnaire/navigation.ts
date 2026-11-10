import { EngineError } from "../errors";
import type { Answers, QuestionId, QuestionProgress } from "../types";
import { QUESTIONS, type Question } from "./questions";
import { isAnswerValid } from "./validate";
import { visibleQuestions } from "./visibility";

function orderOf(questionId: QuestionId): number {
  const index = QUESTIONS.findIndex((question) => question.id === questionId);
  if (index === -1)
    throw new EngineError("INVALID_ANSWERS", { question: questionId, reason: "unknown_option" });
  return index;
}

function visibleWithOrder(answers: Answers): { question: Question; order: number }[] {
  return visibleQuestions(answers).map((question) => ({ question, order: orderOf(question.id) }));
}

export function questionProgress(answers: Answers, questionId: QuestionId): QuestionProgress {
  const current = orderOf(questionId);
  const visible = visibleWithOrder(answers);
  return {
    position: visible.filter(({ order }) => order <= current).length,
    total: visible.length,
  };
}

/** null after the last visible question. */
export function nextQuestion(answers: Answers, questionId: QuestionId): QuestionId | null {
  const current = orderOf(questionId);
  return visibleWithOrder(answers).find(({ order }) => order > current)?.question.id ?? null;
}

/** null before the first visible question. */
export function previousQuestion(answers: Answers, questionId: QuestionId): QuestionId | null {
  const current = orderOf(questionId);
  const before = visibleWithOrder(answers).filter(({ order }) => order < current);
  return before[before.length - 1]?.question.id ?? null;
}

/** First visible question without a valid answer; the last visible one when all are answered. */
export function resumeQuestion(answers: Answers): QuestionId {
  const visible = visibleQuestions(answers);
  const pending = visible.find((question) => !isAnswerValid(question, answers[question.id]));
  const target = pending ?? visible[visible.length - 1];
  if (!target) throw new EngineError("INVALID_ANSWERS", { reason: "missing" });
  return target.id;
}

export function isQuestionnaireComplete(answers: Answers): boolean {
  return visibleQuestions(answers).every((question) => isAnswerValid(question, answers[question.id]));
}
