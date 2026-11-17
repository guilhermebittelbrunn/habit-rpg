import type { DbAdapter, SqlValue } from "../adapter";
import {
  BACKUP_FORMAT,
  BACKUP_SETTINGS_KEYS,
  BACKUP_TABLES,
  type BackupDocument,
  type BackupRow,
  type BackupTable,
  type BackupTableSpec,
  type BackupTables,
} from "../backup/schema";
import { invalidBackup } from "../backup/validate";
import { getSchemaVersion } from "../db";
import { DataError, isDataError } from "../errors";
import { SETTINGS_KEYS } from "./SettingsRepository";

const UPSERT_SETTING = `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`;

// Table and column names come only from BACKUP_TABLES, never from the file.
function columnList(spec: BackupTableSpec): string {
  return spec.columns.map((column) => column.name).join(", ");
}

function selectSql(spec: BackupTableSpec): { sql: string; params: SqlValue[] } {
  const select = `SELECT ${columnList(spec)} FROM ${spec.name}`;
  if (spec.name === "settings") {
    const placeholders = BACKUP_SETTINGS_KEYS.map(() => "?").join(", ");
    return {
      sql: `${select} WHERE key IN (${placeholders}) ORDER BY key`,
      params: [...BACKUP_SETTINGS_KEYS],
    };
  }
  if (spec.name === "answers") return { sql: `${select} WHERE is_draft = 0 ORDER BY id`, params: [] };
  return { sql: `${select} ORDER BY ${spec.key}`, params: [] };
}

function insertSql(spec: BackupTableSpec): string {
  const placeholders = spec.columns.map(() => "?").join(", ");
  return `INSERT INTO ${spec.name} (${columnList(spec)}) VALUES (${placeholders})`;
}

/** Children first, so no foreign key points at a deleted row; settings are handled by the caller. */
async function deleteProgramData(tx: DbAdapter): Promise<void> {
  for (const spec of [...BACKUP_TABLES].reverse()) {
    if (spec.name !== "settings") await tx.run(`DELETE FROM ${spec.name}`);
  }
}

export interface ReplaceAllOptions {
  /** Keeps the device's language row (or its absence) and skips the file's. */
  keepLanguage?: boolean;
}

export class BackupRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Every table as the backup carries it, ordered by key; no draft answers, only the backed-up settings. */
  async read(): Promise<BackupTables> {
    const tables: Partial<Record<BackupTable, readonly BackupRow[]>> = {};
    for (const spec of BACKUP_TABLES) {
      const { sql, params } = selectSql(spec);
      tables[spec.name] = await this.db.all<BackupRow>(sql, params);
    }
    return tables as BackupTables;
  }

  async export(now: Date): Promise<BackupDocument> {
    return {
      format: BACKUP_FORMAT,
      schemaVersion: await getSchemaVersion(this.db),
      exportedAt: now.toISOString(),
      tables: await this.read(),
    };
  }

  /**
   * Deletes every table (children first) and writes the document's rows with their original ids, then records
   * `now` as the last backup. With `keepLanguage`, the device's language stays as it is. All or nothing.
   */
  async replaceAll(document: BackupDocument, now: Date, options: ReplaceAllOptions = {}): Promise<void> {
    if (document.schemaVersion !== (await getSchemaVersion(this.db))) throw invalidBackup("schemaVersion");
    const keptSettings: string[] = options.keepLanguage
      ? [SETTINGS_KEYS.lastBackupAt, SETTINGS_KEYS.language]
      : [SETTINGS_KEYS.lastBackupAt];
    try {
      await this.db.transaction(async (tx) => {
        await deleteProgramData(tx);
        await tx.run(
          `DELETE FROM settings WHERE key NOT IN (${keptSettings.map(() => "?").join(", ")})`,
          keptSettings,
        );
        for (const spec of BACKUP_TABLES) {
          const sql = insertSql(spec);
          for (const row of document.tables[spec.name]) {
            if (options.keepLanguage && spec.name === "settings" && row.key === SETTINGS_KEYS.language)
              continue;
            await tx.run(
              sql,
              spec.columns.map((column) => row[column.name] ?? null),
            );
          }
        }
        const savedAt = now.toISOString();
        await tx.run(UPSERT_SETTING, [SETTINGS_KEYS.lastBackupAt, savedAt, savedAt]);
      });
    } catch (cause) {
      throw isDataError(cause) ? cause : new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  /** Deletes every table and every setting except the language. All or nothing. */
  async eraseAll(): Promise<void> {
    try {
      await this.db.transaction(async (tx) => {
        await deleteProgramData(tx);
        await tx.run("DELETE FROM settings WHERE key <> ?", [SETTINGS_KEYS.language]);
      });
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
