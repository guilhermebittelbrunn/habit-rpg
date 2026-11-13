import type { Migration } from "./types";

export const migration0009: Migration = {
  version: 9,
  name: "phase_shown",
  up: (db) => db.exec("ALTER TABLE programs ADD COLUMN phase_shown TEXT;"),
};
