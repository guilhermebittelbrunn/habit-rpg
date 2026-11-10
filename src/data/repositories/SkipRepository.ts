import type { LocalDate, QuestId, SkipReason } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import { rowToStoredSkip, type SkipRow, type StoredSkip } from "../mappers/skipMapper";

export type { StoredSkip } from "../mappers/skipMapper";

export interface SkipQuestInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  reason: SkipReason | null;
}

// A quest done that day stays done: the skip is only written while there is no completion.
const INSERT_SKIP = `INSERT INTO skips (program_id, quest_id, date, reason, created_at)
  SELECT ?, ?, ?, ?, ?
  WHERE NOT EXISTS (SELECT 1 FROM completions WHERE program_id = ? AND quest_id = ? AND date = ?)
  ON CONFLICT (program_id, quest_id, date) DO UPDATE SET reason = excluded.reason`;

export class SkipRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Skips a quest on a day; skipping again replaces the reason. False when the quest is already done that day. */
  async skip(input: SkipQuestInput, now: Date): Promise<boolean> {
    try {
      const { changes } = await this.db.run(INSERT_SKIP, [
        input.programId,
        input.questId,
        input.date,
        input.reason,
        now.toISOString(),
        input.programId,
        input.questId,
        input.date,
      ]);
      return changes > 0;
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  /** False when there was no skip. */
  async unskip(programId: number, questId: QuestId, date: LocalDate): Promise<boolean> {
    try {
      const { changes } = await this.db.run(
        "DELETE FROM skips WHERE program_id = ? AND quest_id = ? AND date = ?",
        [programId, questId, date],
      );
      return changes > 0;
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async listOn(programId: number, date: LocalDate): Promise<StoredSkip[]> {
    const rows = await this.db.all<SkipRow>(
      `SELECT id, program_id, quest_id, date, reason, created_at FROM skips
        WHERE program_id = ? AND date = ? ORDER BY id`,
      [programId, date],
    );
    return rows.map(rowToStoredSkip);
  }
}
