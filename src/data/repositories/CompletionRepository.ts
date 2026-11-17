import type { CompletionDayXp, DayXp, LocalDate, QuestId, SessionEntry, XpEntry } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import { amountParams, UPSERT_AMOUNT } from "../mappers/amountMapper";
import {
  type CompletionRow,
  INSERT_XP_ENTRY,
  rowToStoredCompletion,
  type StoredCompletion,
  xpEntryToParams,
} from "../mappers/progressMapper";
import { DELETE_SESSION, sessionParams, UPSERT_SESSION } from "../mappers/sessionMapper";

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
  /** Bonuses of each later day up to today, recomputed because this day changed. */
  laterDays?: readonly DayXp[];
  /** XP of this quest's completions on later days, recomputed because the start bonus follows the days. */
  laterQuestXp?: readonly CompletionDayXp[];
  /** Day's total to record with the completion, for quests that accept partial amounts. */
  amount?: number;
  /** Session to record with the completion; without it, a record already there stays. */
  session?: SessionEntry;
}

export interface UndoCompletionInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  /** `dayBonusXp` for the day, without the undone completion. */
  dayXp: readonly XpEntry[];
  /** Bonuses of each later day up to today, recomputed because this day changed. */
  laterDays?: readonly DayXp[];
  /** XP of this quest's completions on later days, recomputed because the start bonus follows the days. */
  laterQuestXp?: readonly CompletionDayXp[];
  /** Day's total left after the undo, for quests that accept partial amounts. */
  amount?: number;
  /** Session left after the undo; without it, the day's record goes with the completion. */
  session?: SessionEntry;
}

// Written before the completion, so the early returns (a second tap, nothing to undo) still leave the total right.
async function writeAmount(
  tx: DbAdapter,
  input: { programId: number; questId: QuestId; date: LocalDate; amount?: number },
  updatedAt: string,
): Promise<void> {
  if (input.amount === undefined) return;
  await tx.run(UPSERT_AMOUNT, amountParams({ ...input, amount: input.amount }, updatedAt));
}

// Written before the completion, like the amount. Undoing without a session clears the day's record: a record that
// reaches the goal next to a quest to do would contradict it.
async function writeSession(
  tx: DbAdapter,
  input: { programId: number; questId: QuestId; date: LocalDate; session?: SessionEntry },
  updatedAt: string,
  clearWhenAbsent: boolean,
): Promise<void> {
  if (input.session) {
    await tx.run(UPSERT_SESSION, sessionParams({ ...input, entry: input.session }, updatedAt));
  } else if (clearWhenAbsent) {
    await tx.run(DELETE_SESSION, [input.programId, input.questId, input.date]);
  }
}

const INSERT_COMPLETION = `INSERT INTO completions (program_id, quest_id, date, minimal, created_at)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (program_id, quest_id, date) DO NOTHING`;
const DELETE_SKIP = "DELETE FROM skips WHERE program_id = ? AND quest_id = ? AND date = ?";
const DELETE_DAY_XP = `DELETE FROM xp_ledger
  WHERE program_id = ? AND date = ? AND kind IN ('full_day', 'streak_milestone')`;

// Every day is cleared before any is written: a milestone may move from today to yesterday, and the
// once-per-milestone index would reject it while today's row still exists.
async function replaceDaysXp(
  tx: DbAdapter,
  programId: number,
  days: readonly DayXp[],
  createdAt: string,
): Promise<void> {
  for (const day of days) await tx.run(DELETE_DAY_XP, [programId, day.date]);
  for (const day of days) {
    for (const entry of day.entries) {
      await tx.run(INSERT_XP_ENTRY, xpEntryToParams(programId, entry, null, createdAt));
    }
  }
}

const DELETE_COMPLETION_XP = `DELETE FROM xp_ledger
  WHERE completion_id = ? AND kind IN ('quest', 'start_bonus')`;

async function replaceQuestXp(
  tx: DbAdapter,
  input: { programId: number; questId: QuestId; laterQuestXp?: readonly CompletionDayXp[] },
  createdAt: string,
): Promise<void> {
  for (const day of input.laterQuestXp ?? []) {
    const completion = await tx.get<{ id: number }>(
      "SELECT id FROM completions WHERE program_id = ? AND quest_id = ? AND date = ?",
      [input.programId, input.questId, day.date],
    );
    if (!completion) continue;
    await tx.run(DELETE_COMPLETION_XP, [completion.id]);
    for (const entry of day.entries) {
      await tx.run(INSERT_XP_ENTRY, xpEntryToParams(input.programId, entry, completion.id, createdAt));
    }
  }
}

function editedDays(input: {
  date: LocalDate;
  dayXp: readonly XpEntry[];
  laterDays?: readonly DayXp[];
}): DayXp[] {
  return [{ date: input.date, entries: input.dayXp }, ...(input.laterDays ?? [])];
}

export class CompletionRepository {
  constructor(private readonly db: DbAdapter) {}

  /**
   * Records a completion with its XP, drops a skip of the same quest and day and rewrites the bonuses of the
   * day and of `laterDays` and the XP of `laterQuestXp`, in one transaction, with the day's `amount` and
   * `session` when given. A second tap on the same quest and day writes only those and returns the existing
   * completion.
   */
  async complete(input: CompleteQuestInput, now: Date): Promise<{ completionId: number; created: boolean }> {
    const createdAt = now.toISOString();
    try {
      return await this.db.transaction(async (tx) => {
        await writeAmount(tx, input, createdAt);
        await writeSession(tx, input, createdAt, false);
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
        await tx.run(DELETE_SKIP, [input.programId, input.questId, input.date]);
        await replaceDaysXp(tx, input.programId, editedDays(input), createdAt);
        await replaceQuestXp(tx, input, createdAt);
        return { completionId, created: true };
      });
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  /**
   * Deletes a completion (its XP goes with it) and rewrites the bonuses of the day and of `laterDays` and the
   * XP of `laterQuestXp`, with the day's `amount` when given. The day's session is replaced by `session`, or
   * deleted without it. False when there was no completion.
   */
  async undo(input: UndoCompletionInput, now: Date): Promise<boolean> {
    try {
      return await this.db.transaction(async (tx) => {
        await writeAmount(tx, input, now.toISOString());
        await writeSession(tx, input, now.toISOString(), true);
        const deleted = await tx.run(
          "DELETE FROM completions WHERE program_id = ? AND quest_id = ? AND date = ?",
          [input.programId, input.questId, input.date],
        );
        if (deleted.changes === 0) return false;
        await replaceDaysXp(tx, input.programId, editedDays(input), now.toISOString());
        await replaceQuestXp(tx, input, now.toISOString());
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

  /** Completions of the programs before `programId` with the same profile: they carry the attributes over. */
  async listEarlierInProfile(programId: number): Promise<StoredCompletion[]> {
    const rows = await this.db.all<CompletionRow>(
      `SELECT c.id, c.program_id, c.quest_id, c.date, c.minimal, c.created_at
        FROM completions c JOIN programs p ON p.id = c.program_id
        WHERE p.profile_id = (SELECT profile_id FROM programs WHERE id = ?) AND p.id < ?
        ORDER BY c.date, c.id`,
      [programId, programId],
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
