import type { Migration } from "./types";

export const migration0007: Migration = {
  version: 7,
  name: "commitment",
  up: (db) => db.exec("ALTER TABLE programs ADD COLUMN commitment_signed_at TEXT;"),
};
