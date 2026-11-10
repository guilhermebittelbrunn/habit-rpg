import type { Energy, LocalDate } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import { type CheckinRow, rowToStoredCheckin, type StoredCheckin } from "../mappers/progressMapper";

export type { StoredCheckin } from "../mappers/progressMapper";

export class CheckinRepository {
  constructor(private readonly db: DbAdapter) {}

  /** One check-in per day: answering again on the same day replaces the energy. */
  async save(date: LocalDate, energy: Energy, now: Date): Promise<void> {
    try {
      await this.db.run(
        `INSERT INTO checkins (date, energy, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(date) DO UPDATE SET energy = excluded.energy, updated_at = excluded.updated_at`,
        [date, energy, now.toISOString()],
      );
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async get(date: LocalDate): Promise<Energy | null> {
    const row = await this.db.get<CheckinRow>("SELECT date, energy FROM checkins WHERE date = ?", [date]);
    return row ? rowToStoredCheckin(row).energy : null;
  }

  async listBetween(from: LocalDate, to: LocalDate): Promise<StoredCheckin[]> {
    const rows = await this.db.all<CheckinRow>(
      "SELECT date, energy FROM checkins WHERE date BETWEEN ? AND ? ORDER BY date",
      [from, to],
    );
    return rows.map(rowToStoredCheckin);
  }
}
