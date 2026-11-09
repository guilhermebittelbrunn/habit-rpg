import type { Migration } from "./types";

export const migration0002: Migration = {
  version: 2,
  name: "answers_profiles",
  up: (db) =>
    db.exec(`
      CREATE TABLE answers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        questionnaire_version INTEGER NOT NULL,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        answers_id INTEGER NOT NULL REFERENCES answers(id) ON DELETE CASCADE,
        pillar_body INTEGER NOT NULL,
        pillar_mind INTEGER NOT NULL,
        pillar_rest INTEGER NOT NULL,
        pillar_fuel INTEGER NOT NULL,
        pillar_drive INTEGER NOT NULL,
        pillar_connection INTEGER NOT NULL,
        pillar_purpose INTEGER NOT NULL,
        focus TEXT NOT NULL,
        reset_type TEXT NOT NULL,
        attribute_con INTEGER NOT NULL,
        attribute_foc INTEGER NOT NULL,
        attribute_dis INTEGER NOT NULL,
        attribute_str INTEGER NOT NULL,
        attribute_wis INTEGER NOT NULL,
        baseline TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX profiles_answers_id ON profiles (answers_id);
    `),
};
