import type { LocalDate, QuestId, XpEntry } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import {
  type CompletionRow,
  INSERT_XP_ENTRY,
  rowToStoredCompletion,
  type StoredCompletion,
  xpEntryToParams,
} from "../mappers/progressMapper";

export type { StoredCompletion } from "../mappers/progressMapper";

export interface CompleteQuestInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  /** Done as the minimal version on a difficult day. */
  minimal: boolean;
  /** `completionXp` for this completion. */
  questXp: readonly XpEntry[];
  /** `dayBonusXp` for the day, already counting this completion. */
  dayXp: readonly XpEntry[];
}

export interface UndoCompletionInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  /** `dayBonusXp` for the day, without the undone completion. */
  dayXp: readonly XpEntry[];
}

const INSERT_COMPLETION = `INSERT INTO completions (program_id, quest_id, date, minimal, created_at)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (program_id, quest_id, date) DO NOTHING`;
const DELETE_DAY_XP = `DELETE FROM xp_ledger
  WHERE program_id = ? AND date = ? AND kind IN ('full_day', 'streak_milestone')`;

async function replaceDayXp(
  tx: DbAdapter,
  programId: number,
  date: LocalDate,
  dayXp: readonly XpEntry[],
  createdAt: string,
): Promise<void> {
  await tx.run(DELETE_DAY_XP, [programId, date]);
  for (const entry of dayXp)
    await tx.run(INSERT_XP_ENTRY, xpEntryToParams(programId, entry, null, createdAt));
}

export class CompletionRepository {
  constructor(private readonly db: DbAdapter) {}

  /**
   * Records a completion with its XP and rewrites the day's bonuses, in one transaction. A second tap on the
   * same quest and day writes nothing and returns the existing completion.
   */
  async complete(input: CompleteQuestInput, now: Date): Promise<{ completionId: number; created: boolean }> {
    const createdAt = now.toISOString();
    try {
      return await this.db.transaction(async (tx) => {
        const inserted = await tx.run(INSERT_COMPLETION, [
          input.programId,
          input.questId,
          input.date,
          input.minimal ? 1 : 0,
          createdAt,
        ]);
        if (inserted.changes === 0) {
          const existing = await tx.get<{ id: number }>(
            "SELECT id FROM completions WHERE program_id = ? AND quest_id = ? AND date = ?",
            [input.programId, input.questId, input.date],
          );
          if (!existing) throw new Error("completion conflict without a row");
          return { completionId: existing.id, created: false };
        }
        const completionId = inserted.lastInsertRowId;
        for (const entry of input.questXp) {
          await tx.run(INSERT_XP_ENTRY, xpEntryToParams(input.programId, entry, completionId, createdAt));
        }
        await replaceDayXp(tx, input.programId, input.date, input.dayXp, createdAt);
        return { completionId, created: true };
      });
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  /** Deletes a completion (its XP goes with it) and rewrites the day's bonuses. False when there was none. */
  async undo(input: UndoCompletionInput, now: Date): Promise<boolean> {
    try {
      return await this.db.transaction(async (tx) => {
        const deleted = await tx.run(
          "DELETE FROM completions WHERE program_id = ? AND quest_id = ? AND date = ?",
          [input.programId, input.questId, input.date],
        );
        if (deleted.changes === 0) return false;
        await replaceDayXp(tx, input.programId, input.date, input.dayXp, now.toISOString());
        return true;
      });
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async listBetween(programId: number, from: LocalDate, to: LocalDate): Promise<StoredCompletion[]> {
    const rows = await this.db.all<CompletionRow>(
      `SELECT id, program_id, quest_id, date, minimal, created_at FROM completions
        WHERE program_id = ? AND date BETWEEN ? AND ? ORDER BY date, id`,
      [programId, from, to],
    );
    return rows.map(rowToStoredCompletion);
  }

  /** Completions of a quest before a day, in every program: they decide the start bonus. */
  async countBefore(questId: QuestId, date: LocalDate): Promise<number> {
    const row = await this.db.get<{ total: number }>(
      "SELECT COUNT(*) AS total FROM completions WHERE quest_id = ? AND date < ?",
      [questId, date],
    );
    return row?.total ?? 0;
  }
}
