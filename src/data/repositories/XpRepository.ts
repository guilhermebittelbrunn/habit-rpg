import type { LocalDate } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { rowToStoredXpEntry, type StoredXpEntry, type XpLedgerRow } from "../mappers/progressMapper";

export type { StoredXpEntry } from "../mappers/progressMapper";

export class XpRepository {
  constructor(private readonly db: DbAdapter) {}

  /** XP of every program: the level belongs to the person, not to the cycle. */
  async total(): Promise<number> {
    const row = await this.db.get<{ total: number }>(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM xp_ledger",
    );
    return row?.total ?? 0;
  }

  async listByProgram(programId: number): Promise<StoredXpEntry[]> {
    const rows = await this.db.all<XpLedgerRow>(
      `SELECT id, program_id, kind, amount, date, quest_id, completion_id, week_number, streak_days, created_at
        FROM xp_ledger WHERE program_id = ? ORDER BY date, id`,
      [programId],
    );
    return rows.map(rowToStoredXpEntry);
  }

  /**
   * Streak milestones already paid in a program, leaving out the given day: that day's bonuses are rewritten
   * whenever it changes, so its own milestone must be computed again rather than counted as paid.
   */
  async paidMilestones(programId: number, excludingDate: LocalDate): Promise<number[]> {
    const rows = await this.db.all<{ streak_days: number }>(
      `SELECT streak_days FROM xp_ledger
        WHERE program_id = ? AND kind = 'streak_milestone' AND date <> ? ORDER BY streak_days`,
      [programId, excludingDate],
    );
    return rows.map((row) => row.streak_days);
  }

  /** Streak milestones paid on days before `date`; every day from `date` on is about to be recomputed. */
  async paidMilestonesBefore(programId: number, date: LocalDate): Promise<number[]> {
    const rows = await this.db.all<{ streak_days: number }>(
      `SELECT streak_days FROM xp_ledger
        WHERE program_id = ? AND kind = 'streak_milestone' AND date < ? ORDER BY streak_days`,
      [programId, date],
    );
    return rows.map((row) => row.streak_days);
  }
}
