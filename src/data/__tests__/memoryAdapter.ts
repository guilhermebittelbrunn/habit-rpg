import { DatabaseSync } from "node:sqlite";
import type { DbAdapter, SqlValue } from "@/data/adapter";

export function createMemoryAdapter(): DbAdapter {
  const database = new DatabaseSync(":memory:");

  const adapter: DbAdapter = {
    async run(sql, params: readonly SqlValue[] = []) {
      const result = database.prepare(sql).run(...params);
      return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
    },
    async all<Row>(sql: string, params: readonly SqlValue[] = []) {
      return database.prepare(sql).all(...params) as Row[];
    },
    async get<Row>(sql: string, params: readonly SqlValue[] = []) {
      return (database.prepare(sql).get(...params) as Row | undefined) ?? null;
    },
    async exec(sql) {
      database.exec(sql);
    },
    async transaction<T>(work: (tx: DbAdapter) => Promise<T>): Promise<T> {
      database.exec("BEGIN");
      try {
        const result = await work(adapter);
        database.exec("COMMIT");
        return result;
      } catch (error) {
        database.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return adapter;
}
