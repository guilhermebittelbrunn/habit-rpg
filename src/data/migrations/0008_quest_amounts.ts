import type { Migration } from "./types";

export const migration0008: Migration = {
  version: 8,
  name: "quest_amounts",
  up: (db) =>
    db.exec(`
      CREATE TABLE quest_amounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        amount_milli INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date)
      );
      CREATE INDEX quest_amounts_program_date ON quest_amounts (program_id, date);
    `),
};
