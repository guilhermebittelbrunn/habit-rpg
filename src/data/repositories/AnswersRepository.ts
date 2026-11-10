import { QUESTIONNAIRE_VERSION } from "@/engine/questionnaire/questions";
import type { Answers } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import {
  type AnswersRow,
  answersToPayload,
  rowToStoredAnswers,
  type StoredAnswers,
} from "../mappers/answersMapper";

export type { StoredAnswers } from "../mappers/answersMapper";

export class AnswersRepository {
  constructor(private readonly db: DbAdapter) {}

  async save(answers: Answers, now: Date): Promise<number> {
    try {
      const result = await this.db.run(
        "INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)",
        [QUESTIONNAIRE_VERSION, answersToPayload(answers), now.toISOString()],
      );
      return result.lastInsertRowId;
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async getLatest(): Promise<StoredAnswers | null> {
    const row = await this.db.get<AnswersRow>(
      `SELECT id, questionnaire_version, payload, created_at FROM answers
        WHERE is_draft = 0 ORDER BY id DESC LIMIT 1`,
    );
    return row ? rowToStoredAnswers(row) : null;
  }

  /** The questionnaire in progress; null without a draft or when it was saved by another questionnaire version. */
  async getDraft(): Promise<Answers | null> {
    const row = await this.db.get<AnswersRow>(
      "SELECT id, questionnaire_version, payload, created_at FROM answers WHERE is_draft = 1",
    );
    if (!row || row.questionnaire_version !== QUESTIONNAIRE_VERSION) return null;
    return rowToStoredAnswers(row).answers;
  }

  /** Keeps a single draft row, with every answer given so far, including those of questions now hidden. */
  async saveDraft(answers: Answers, now: Date): Promise<void> {
    const payload = answersToPayload(answers);
    const savedAt = now.toISOString();
    try {
      const { changes } = await this.db.run(
        "UPDATE answers SET questionnaire_version = ?, payload = ?, created_at = ? WHERE is_draft = 1",
        [QUESTIONNAIRE_VERSION, payload, savedAt],
      );
      if (changes > 0) return;
      await this.db.run(
        "INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (?, ?, ?, 1)",
        [QUESTIONNAIRE_VERSION, payload, savedAt],
      );
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async deleteDraft(): Promise<void> {
    try {
      await this.db.run("DELETE FROM answers WHERE is_draft = 1");
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
