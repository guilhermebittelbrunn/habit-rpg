import type { SQLiteDatabase } from "expo-sqlite";
import type { DbAdapter, SqlValue } from "./adapter";

// Only the async API: the *Sync calls need SharedArrayBuffer on web.
export function createExpoSqliteAdapter(db: SQLiteDatabase): DbAdapter {
  const adapter: DbAdapter = {
    async run(sql, params = []) {
      const result = await db.runAsync(sql, [...params]);
      return { changes: result.changes, lastInsertRowId: result.lastInsertRowId };
    },
    all: <Row>(sql: string, params: readonly SqlValue[] = []) => db.getAllAsync<Row>(sql, [...params]),
    get: <Row>(sql: string, params: readonly SqlValue[] = []) => db.getFirstAsync<Row>(sql, [...params]),
    exec: (sql) => db.execAsync(sql),
    async transaction<T>(work: (tx: DbAdapter) => Promise<T>): Promise<T> {
      let result: T | undefined;
      await db.withTransactionAsync(async () => {
        result = await work(adapter);
      });
      return result as T;
    },
  };
  return adapter;
}
