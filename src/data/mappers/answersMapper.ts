import { upgradeAnswers } from "@/engine/questionnaire/upgrade";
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

/** Answers stored by an older questionnaire come back in the current shape; the row itself is not rewritten. */
export function rowToStoredAnswers(row: AnswersRow): StoredAnswers {
  return {
    id: row.id,
    questionnaireVersion: row.questionnaire_version,
    answers: upgradeAnswers(JSON.parse(row.payload), row.questionnaire_version),
    createdAt: row.created_at,
  };
}
