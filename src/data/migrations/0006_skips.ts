import type { Migration } from "./types";

export const migration0006: Migration = {
  version: 6,
  name: "skips",
  up: (db) =>
    db.exec(`
      CREATE TABLE skips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        reason TEXT,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date)
      );
      CREATE INDEX skips_program_date ON skips (program_id, date);
    `),
};
