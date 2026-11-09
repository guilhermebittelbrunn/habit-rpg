export type SqlValue = string | number | null;

export interface RunResult {
  changes: number;
  lastInsertRowId: number;
}

export interface DbAdapter {
  run(sql: string, params?: readonly SqlValue[]): Promise<RunResult>;
  all<Row>(sql: string, params?: readonly SqlValue[]): Promise<Row[]>;
  get<Row>(sql: string, params?: readonly SqlValue[]): Promise<Row | null>;
  exec(sql: string): Promise<void>;
  transaction<T>(work: (tx: DbAdapter) => Promise<T>): Promise<T>;
}
