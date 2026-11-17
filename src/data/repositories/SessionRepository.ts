import type { LocalDate, QuestId, SessionEntry, SessionRecord } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import { rowToSessionRecord, type SessionRow, sessionParams, UPSERT_SESSION } from "../mappers/sessionMapper";

export interface SetSessionInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  entry: SessionEntry;
}

export class SessionRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Sessions recorded on a day of the program. */
  async listOn(programId: number, date: LocalDate): Promise<SessionRecord[]> {
    const rows = await this.db.all<SessionRow>(
      `SELECT quest_id, date, minutes, speed_deci_kmh, distance_m FROM quest_sessions
        WHERE program_id = ? AND date = ? ORDER BY id`,
      [programId, date],
    );
    return rows.map(rowToSessionRecord);
  }

  /** Writes the day's session of a quest, replacing the previous one. */
  async set(input: SetSessionInput, now: Date): Promise<void> {
    try {
      await this.db.run(UPSERT_SESSION, sessionParams(input, now.toISOString()));
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
