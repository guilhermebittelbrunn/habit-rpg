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
      "SELECT id, questionnaire_version, payload, created_at FROM answers ORDER BY id DESC LIMIT 1",
    );
    return row ? rowToStoredAnswers(row) : null;
  }
}
