import type { Migration } from "./types";

export const migration0005: Migration = {
  version: 5,
  name: "answers_draft",
  up: (db) =>
    db.exec(`
      ALTER TABLE answers ADD COLUMN is_draft INTEGER NOT NULL DEFAULT 0;
      CREATE UNIQUE INDEX answers_single_draft ON answers (is_draft) WHERE is_draft = 1;
    `),
};
