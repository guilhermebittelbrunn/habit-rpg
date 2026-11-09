import type { DbAdapter } from "./adapter";
import { runMigrations } from "./db";
import { DataError, isDataError } from "./errors";
import { openAdapter } from "./openAdapter";

let pending: Promise<DbAdapter> | null = null;

async function openAndMigrate(): Promise<DbAdapter> {
  let db: DbAdapter;
  try {
    db = await openAdapter();
    await db.exec("PRAGMA foreign_keys = ON");
  } catch (cause) {
    throw new DataError("DB_OPEN_FAILED", { cause });
  }
  await runMigrations(db);
  return db;
}

export function openDatabase(): Promise<DbAdapter> {
  if (!pending) {
    pending = openAndMigrate().catch((error: unknown) => {
      pending = null;
      throw isDataError(error) ? error : new DataError("DB_OPEN_FAILED", { cause: error });
    });
  }
  return pending;
}
