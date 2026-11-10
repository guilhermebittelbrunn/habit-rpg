import { DataError } from "../errors";
import {
  BACKUP_FORMAT,
  BACKUP_MIN_SCHEMA_VERSION,
  type BackupDocument,
  CURRENT_SCHEMA_VERSION,
} from "./schema";
import { BACKUP_UPGRADES, type BackupUpgrade, upgradeTables } from "./upgrade";
import { invalidBackup, isInstant, isPlainObject, validateTables } from "./validate";

const DOCUMENT_KEYS = ["format", "schemaVersion", "exportedAt", "tables"] as const;

function hasDocumentKeys(value: Record<string, unknown>): boolean {
  const own = Object.keys(value);
  return own.length === DOCUMENT_KEYS.length && DOCUMENT_KEYS.every((key) => Object.hasOwn(value, key));
}

/**
 * Reads a backup file into a document of the current schema version. Throws `BACKUP_NOT_JSON` when the text is
 * not JSON, `BACKUP_FROM_NEWER_APP` when a newer app wrote it and `BACKUP_INVALID` for anything else it does not
 * recognize. Never touches the database.
 */
export function parseBackup(
  text: string,
  upgrades: Readonly<Record<number, BackupUpgrade>> = BACKUP_UPGRADES,
): BackupDocument {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (cause) {
    throw new DataError("BACKUP_NOT_JSON", { cause });
  }
  if (!isPlainObject(parsed) || !hasDocumentKeys(parsed) || parsed.format !== BACKUP_FORMAT) {
    throw invalidBackup("document");
  }
  const { schemaVersion, exportedAt, tables } = parsed;
  if (typeof schemaVersion !== "number" || !Number.isInteger(schemaVersion)) {
    throw invalidBackup("schemaVersion");
  }
  if (schemaVersion > CURRENT_SCHEMA_VERSION) {
    throw new DataError("BACKUP_FROM_NEWER_APP", { cause: `schemaVersion ${schemaVersion}` });
  }
  if (schemaVersion < BACKUP_MIN_SCHEMA_VERSION) throw invalidBackup("schemaVersion");
  if (!isInstant(exportedAt)) throw invalidBackup("exportedAt");
  if (!isPlainObject(tables)) throw invalidBackup("tables");
  return {
    format: BACKUP_FORMAT,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt,
    tables: validateTables(upgradeTables(tables, schemaVersion, CURRENT_SCHEMA_VERSION, upgrades)),
  };
}
