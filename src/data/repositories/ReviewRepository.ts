import type { WeekReviewResult } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import { programQuestToParams } from "../mappers/programMapper";
import {
  INSERT_XP_ENTRY,
  rowToStoredQuestReview,
  type StoredQuestReview,
  type WeeklyReviewRow,
  xpEntryToParams,
} from "../mappers/progressMapper";

export type { StoredQuestReview } from "../mappers/progressMapper";

export interface SaveReviewInput {
  programId: number;
  /** `reviewWeek` with the person's choices already applied by `applyReviewChoices`. */
  result: WeekReviewResult;
}

const INSERT_REVIEW = `INSERT INTO weekly_reviews
  (program_id, week_number, quest_id, done, scheduled, automaticity, liking, outcome, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
const UPDATE_STATUS = `UPDATE quests_state SET status = ?, status_since = ?
  WHERE program_id = ? AND quest_id = ? AND status = 'active'`;
const INSERT_QUEST_STATE = `INSERT INTO quests_state
  (program_id, quest_id, anchor, goal, substitute, start_date, status, status_since, origin)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
const INSERT_PLAN_WEEK = `INSERT INTO plan_weeks (program_id, week_number, start_date, items, created_at)
  VALUES (?, ?, ?, ?, ?)`;

export class ReviewRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Notes, status changes, new quests, the next week and the week's XP, in one transaction. */
  async save({ programId, result }: SaveReviewInput, now: Date): Promise<void> {
    const createdAt = now.toISOString();
    try {
      await this.db.transaction(async (tx) => {
        for (const review of result.quests) {
          await tx.run(INSERT_REVIEW, [
            programId,
            result.weekNumber,
            review.questId,
            review.done,
            review.scheduled,
            review.automaticity,
            review.liking,
            review.outcome,
            createdAt,
          ]);
        }
        for (const change of result.statusChanges) {
          const updated = await tx.run(UPDATE_STATUS, [
            change.status,
            change.date,
            programId,
            change.questId,
          ]);
          if (updated.changes !== 1) throw new Error(`no active quest ${change.questId} to update`);
        }
        for (const quest of result.addedQuests) {
          await tx.run(INSERT_QUEST_STATE, programQuestToParams(programId, quest));
        }
        if (result.nextWeek) {
          await tx.run(INSERT_PLAN_WEEK, [
            programId,
            result.nextWeek.weekNumber,
            result.nextWeek.startDate,
            JSON.stringify(result.nextWeek.items),
            createdAt,
          ]);
        }
        for (const entry of result.xp) {
          await tx.run(INSERT_XP_ENTRY, xpEntryToParams(programId, entry, null, createdAt));
        }
      });
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async getWeek(programId: number, weekNumber: number): Promise<StoredQuestReview[]> {
    const rows = await this.db.all<WeeklyReviewRow>(
      `SELECT week_number, quest_id, done, scheduled, automaticity, liking, outcome FROM weekly_reviews
        WHERE program_id = ? AND week_number = ? ORDER BY id`,
      [programId, weekNumber],
    );
    return rows.map(rowToStoredQuestReview);
  }

  async getLastReviewedWeek(programId: number): Promise<number | null> {
    const row = await this.db.get<{ week: number | null }>(
      "SELECT MAX(week_number) AS week FROM weekly_reviews WHERE program_id = ?",
      [programId],
    );
    return row?.week ?? null;
  }
}
