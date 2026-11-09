import type { Answers } from "@/engine/types";

export interface AnswersRow {
  id: number;
  questionnaire_version: number;
  payload: string;
  created_at: string;
}

export interface StoredAnswers {
  id: number;
  questionnaireVersion: number;
  answers: Answers;
  createdAt: string;
}

export function answersToPayload(answers: Answers): string {
  return JSON.stringify(answers);
}

export function rowToStoredAnswers(row: AnswersRow): StoredAnswers {
  return {
    id: row.id,
    questionnaireVersion: row.questionnaire_version,
    answers: JSON.parse(row.payload) as Answers,
    createdAt: row.created_at,
  };
}
