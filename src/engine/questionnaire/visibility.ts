import type { Answers } from "../types";
import { QUESTIONS, type Question } from "./questions";

export function isQuestionVisible(question: Question, answers: Answers): boolean {
  const rule = question.visibleWhen;
  if (!rule) return true;
  const areas: readonly string[] = Array.isArray(answers.A2) ? answers.A2 : [];
  switch (rule.kind) {
    case "areaSelected":
      return rule.anyOf.some((area) => areas.includes(area));
    case "areaNotSelected":
      return !areas.includes(rule.area);
    case "answerIsNot": {
      const reference = answers[rule.question];
      return reference !== undefined && reference !== rule.option;
    }
  }
}

export function visibleQuestions(answers: Answers): readonly Question[] {
  return QUESTIONS.filter((question) => isQuestionVisible(question, answers));
}

export function pruneHiddenAnswers(answers: Answers): Answers {
  const pruned: Record<string, unknown> = {};
  for (const question of visibleQuestions(answers)) {
    const value = answers[question.id];
    if (value !== undefined) pruned[question.id] = value;
  }
  return pruned as Answers;
}
