import type { Migration } from "./types";

export const migration0003: Migration = {
  version: 3,
  name: "program_plan",
  up: (db) =>
    db.exec(`
      CREATE TABLE programs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        dose_level INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX programs_profile_id ON programs (profile_id);
      CREATE TABLE quests_state (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        anchor TEXT NOT NULL,
        goal TEXT NOT NULL,
        substitute TEXT,
        start_date TEXT NOT NULL,
        UNIQUE (program_id, quest_id)
      );
      CREATE TABLE plan_weeks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        week_number INTEGER NOT NULL,
        start_date TEXT NOT NULL,
        items TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, week_number)
      );
    `),
};
