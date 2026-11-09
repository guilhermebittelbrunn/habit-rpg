import type { DbAdapter } from "./adapter";
import { DataError } from "./errors";
import { MIGRATIONS } from "./migrations";
import type { Migration } from "./migrations/types";

export async function getSchemaVersion(db: DbAdapter): Promise<number> {
  const row = await db.get<{ user_version: number }>("PRAGMA user_version");
  return row?.user_version ?? 0;
}

export async function runMigrations(
  db: DbAdapter,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<number> {
  let version = await getSchemaVersion(db);
  const pending = [...migrations].filter((m) => m.version > version).sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    try {
      await db.transaction(async (tx) => {
        await migration.up(tx);
        // PRAGMA does not accept bound parameters; the version is an integer from the migration list.
        await tx.exec(`PRAGMA user_version = ${Math.trunc(migration.version)}`);
      });
    } catch (cause) {
      throw new DataError("DB_MIGRATION_FAILED", { cause });
    }
    version = migration.version;
  }

  return version;
}
