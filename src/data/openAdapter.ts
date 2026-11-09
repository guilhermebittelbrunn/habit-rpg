import { openDatabaseAsync } from "expo-sqlite";
import type { DbAdapter } from "./adapter";
import { createExpoSqliteAdapter } from "./expoSqliteAdapter";

export const DATABASE_NAME = "habit-rpg.db";

export async function openAdapter(): Promise<DbAdapter> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  return createExpoSqliteAdapter(db);
}
