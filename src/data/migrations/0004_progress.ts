import type { Migration } from "./types";

export const migration0004: Migration = {
  version: 4,
  name: "progress",
  up: (db) =>
    db.exec(`
      ALTER TABLE programs ADD COLUMN streak_contract INTEGER;
      ALTER TABLE quests_state ADD COLUMN status TEXT NOT NULL DEFAULT 'active';
      ALTER TABLE quests_state ADD COLUMN status_since TEXT;
      ALTER TABLE quests_state ADD COLUMN origin TEXT NOT NULL DEFAULT 'plan';
      CREATE TABLE completions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        quest_id TEXT NOT NULL,
        date TEXT NOT NULL,
        minimal INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, quest_id, date)
      );
      CREATE INDEX completions_program_date ON completions (program_id, date);
      CREATE TABLE weekly_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        week_number INTEGER NOT NULL,
        quest_id TEXT NOT NULL,
        done INTEGER NOT NULL,
        scheduled INTEGER NOT NULL,
        automaticity INTEGER,
        liking INTEGER,
        outcome TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE (program_id, week_number, quest_id)
      );
      CREATE TABLE checkins (
        date TEXT PRIMARY KEY NOT NULL,
        energy TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE xp_ledger (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
        kind TEXT NOT NULL,
        amount INTEGER NOT NULL,
        date TEXT NOT NULL,
        quest_id TEXT,
        completion_id INTEGER REFERENCES completions(id) ON DELETE CASCADE,
        week_number INTEGER,
        streak_days INTEGER,
        created_at TEXT NOT NULL
      );
      CREATE INDEX xp_ledger_program_date ON xp_ledger (program_id, date);
      CREATE UNIQUE INDEX xp_ledger_once_per_completion ON xp_ledger (completion_id, kind)
        WHERE completion_id IS NOT NULL;
      CREATE UNIQUE INDEX xp_ledger_once_per_day ON xp_ledger (program_id, date)
        WHERE kind = 'full_day';
      CREATE UNIQUE INDEX xp_ledger_once_per_week ON xp_ledger (program_id, week_number)
        WHERE kind = 'week';
      CREATE UNIQUE INDEX xp_ledger_once_per_graduation ON xp_ledger (program_id, quest_id)
        WHERE kind = 'graduation';
      CREATE UNIQUE INDEX xp_ledger_once_per_milestone ON xp_ledger (program_id, streak_days)
        WHERE kind = 'streak_milestone';
    `),
};
