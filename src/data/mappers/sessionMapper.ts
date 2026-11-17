import type { LocalDate, QuestId, SessionEntry, SessionRecord } from "@/engine/types";
import type { SqlValue } from "../adapter";

/** Speed is stored in tenths of km/h and distance in metres, so the backup keeps them as integers. */
export const SPEED_DECI_PER_KMH = 10;
export const METERS_PER_KM = 1000;

export interface SessionRow {
  quest_id: string;
  date: string;
  minutes: number | null;
  speed_deci_kmh: number | null;
  distance_m: number | null;
}

/** The record's kind comes from which columns are filled; the table's CHECK allows only the two shapes. */
export function rowToSessionRecord(row: SessionRow): SessionRecord {
  const entry: SessionEntry =
    row.minutes !== null && row.speed_deci_kmh !== null
      ? { kind: "time_speed", minutes: row.minutes, speedKmh: row.speed_deci_kmh / SPEED_DECI_PER_KMH }
      : { kind: "distance", distanceKm: (row.distance_m ?? 0) / METERS_PER_KM };
  return { questId: row.quest_id as QuestId, date: row.date, entry };
}

/** `minutes`, `speed_deci_kmh` and `distance_m` of a record. */
export function sessionColumns(entry: SessionEntry): [number | null, number | null, number | null] {
  return entry.kind === "time_speed"
    ? [entry.minutes, Math.round(entry.speedKmh * SPEED_DECI_PER_KMH), null]
    : [null, null, Math.round(entry.distanceKm * METERS_PER_KM)];
}

/** Same rule as the table's CHECK, for backup rows read from a file. */
export function isSessionRowShape(row: Record<string, unknown>): boolean {
  const timeSpeed = row.minutes != null && row.speed_deci_kmh != null && row.distance_m == null;
  const distance = row.minutes == null && row.speed_deci_kmh == null && row.distance_m != null;
  return timeSpeed || distance;
}

export const UPSERT_SESSION = `INSERT INTO quest_sessions
    (program_id, quest_id, date, minutes, speed_deci_kmh, distance_m, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT (program_id, quest_id, date) DO UPDATE SET
    minutes = excluded.minutes, speed_deci_kmh = excluded.speed_deci_kmh,
    distance_m = excluded.distance_m, updated_at = excluded.updated_at`;

export const DELETE_SESSION = "DELETE FROM quest_sessions WHERE program_id = ? AND quest_id = ? AND date = ?";

export function sessionParams(
  input: { programId: number; questId: QuestId; date: LocalDate; entry: SessionEntry },
  updatedAt: string,
): SqlValue[] {
  return [input.programId, input.questId, input.date, ...sessionColumns(input.entry), updatedAt];
}
