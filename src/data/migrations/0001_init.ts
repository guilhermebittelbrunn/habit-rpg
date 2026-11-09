import type { Migration } from "./types";

export const migration0001: Migration = {
  version: 1,
  name: "init",
  up: (db) =>
    db.exec(`
      CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `),
};
