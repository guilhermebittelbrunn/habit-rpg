import type { Migration } from "./types";

export const migration0010: Migration = {
  version: 10,
  name: "quest_sessions",
  up: (db) =>
    db.exec(`
      CREATE TABLE quest_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        minutes INTEGER,
        speed_deci_kmh INTEGER,
        distance_m INTEGER,
        updated_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date),
        CHECK (
          (minutes IS NOT NULL AND speed_deci_kmh IS NOT NULL AND distance_m IS NULL)
          OR (minutes IS NULL AND speed_deci_kmh IS NULL AND distance_m IS NOT NULL)
        )
      );
      CREATE INDEX quest_sessions_program_date ON quest_sessions (program_id, date);
    `),
};
