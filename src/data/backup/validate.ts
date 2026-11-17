import { isLocalDate, parseClock } from "@/engine/calendar";
import { QUEST_CATALOG } from "@/engine/catalog";
import { DAYS_PER_WEEK } from "@/engine/constants";
import { ANCHORS } from "@/engine/questionnaire";
import { isSupportedLanguage } from "@/i18n/languages";
import type { SqlValue } from "../adapter";
import { DataError } from "../errors";
import { SETTINGS_KEYS } from "../repositories/SettingsRepository";
import {
  BACKUP_TABLE_NAMES,
  BACKUP_TABLES,
  type BackupColumn,
  type BackupRow,
  type BackupTableSpec,
  type BackupTables,
  type BackupValueCheck,
} from "./schema";

const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/;
const QUEST_IDS: ReadonlySet<string> = new Set(QUEST_CATALOG.map((quest) => quest.id));
const ANCHOR_NAMES: ReadonlySet<string> = new Set(ANCHORS);
const WEEK_ITEM_KEYS_WITHOUT_RAMP = ["questId", "goal", "frequency", "days", "flexible"] as const;
// Weeks saved before the goal ramp existed have no rampSteps; the program mapper reads them as 0.
const WEEK_ITEM_KEYS = [...WEEK_ITEM_KEYS_WITHOUT_RAMP, "rampSteps"] as const;

/** The path goes in `cause` for debugging; the screen only shows the code. */
export function invalidBackup(path: string): DataError {
  return new DataError("BACKUP_INVALID", { cause: path });
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isInstant(value: unknown): value is string {
  return typeof value === "string" && ISO_INSTANT.test(value) && Number.isFinite(Date.parse(value));
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const own = Object.keys(value);
  return own.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

function isIntegerBetween(value: unknown, min: number, max: number): boolean {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

function isWeekItem(item: unknown): boolean {
  if (!isPlainObject(item)) return false;
  const keys = Object.hasOwn(item, "rampSteps") ? WEEK_ITEM_KEYS : WEEK_ITEM_KEYS_WITHOUT_RAMP;
  return (
    hasExactKeys(item, keys) &&
    typeof item.questId === "string" &&
    QUEST_IDS.has(item.questId) &&
    (item.goal === null || (typeof item.goal === "number" && Number.isFinite(item.goal))) &&
    isIntegerBetween(item.frequency, 0, DAYS_PER_WEEK) &&
    Array.isArray(item.days) &&
    item.days.every((day) => isIntegerBetween(day, 0, DAYS_PER_WEEK - 1)) &&
    typeof item.flexible === "boolean" &&
    (item.rampSteps === undefined || isIntegerBetween(item.rampSteps, 0, Number.MAX_SAFE_INTEGER))
  );
}

function isWeekItems(value: string): boolean {
  const items = parseJson(value);
  return Array.isArray(items) && items.every(isWeekItem);
}

function isAnchorTimes(value: string): boolean {
  const stored = parseJson(value);
  return (
    isPlainObject(stored) &&
    Object.entries(stored).every(
      ([anchor, clock]) =>
        ANCHOR_NAMES.has(anchor) && typeof clock === "string" && parseClock(clock) !== null,
    )
  );
}

function isSettingValue(row: Record<string, unknown>, value: string): boolean {
  if (row.key === SETTINGS_KEYS.language) return isSupportedLanguage(value);
  if (row.key === SETTINGS_KEYS.anchorTimes) return isAnchorTimes(value);
  return false;
}

function passes(check: BackupValueCheck, value: SqlValue, row: Record<string, unknown>): boolean {
  switch (check.kind) {
    case "localDate":
      return typeof value === "string" && isLocalDate(value);
    case "instant":
      return isInstant(value);
    case "oneOf":
      return check.values.includes(value as string | number);
    case "questId":
      return typeof value === "string" && QUEST_IDS.has(value);
    case "jsonObject": {
      if (typeof value !== "string") return false;
      const parsed = parseJson(value);
      if (!isPlainObject(parsed)) return false;
      return check.requiredKey === undefined || typeof parsed[check.requiredKey] === "string";
    }
    case "weekItems":
      return typeof value === "string" && isWeekItems(value);
    case "setting":
      return typeof value === "string" && isSettingValue(row, value);
    case "range":
      return (
        typeof value === "number" && value >= check.min && (check.max === undefined || value <= check.max)
      );
    case "references":
      // Checked once every table is read.
      return true;
  }
}

function hasType(column: BackupColumn, value: unknown): value is SqlValue {
  if (value === null) return column.nullable;
  if (column.type === "integer") return typeof value === "number" && Number.isInteger(value);
  return typeof value === "string";
}

function validateRow(spec: BackupTableSpec, index: number, row: unknown): BackupRow {
  const path = `${spec.name}[${index}]`;
  const names = spec.columns.map((column) => column.name);
  if (!isPlainObject(row) || !hasExactKeys(row, names)) throw invalidBackup(path);
  for (const column of spec.columns) {
    const value = row[column.name];
    if (!hasType(column, value)) throw invalidBackup(`${path}.${column.name}`);
    if (value === null) continue;
    for (const check of column.checks ?? []) {
      if (!passes(check, value, row)) throw invalidBackup(`${path}.${column.name}`);
    }
  }
  if (spec.rowCheck && !spec.rowCheck(row)) throw invalidBackup(path);
  return row as BackupRow;
}

function validateReferences(tables: BackupTables): void {
  for (const spec of BACKUP_TABLES) {
    for (const column of spec.columns) {
      for (const check of column.checks ?? []) {
        if (check.kind !== "references") continue;
        const targets = new Set(tables[check.table].map((row) => row[check.column]));
        tables[spec.name].forEach((row, index) => {
          const value = row[column.name];
          if (value !== null && value !== undefined && !targets.has(value)) {
            throw invalidBackup(`${spec.name}[${index}].${column.name}`);
          }
        });
      }
    }
  }
}

/**
 * The tables of a backup, accepted only when they are exactly what the current schema holds: every table and
 * column, the right types, values the app knows, unique keys and references to rows of the same file.
 * Anything else throws `BACKUP_INVALID`.
 */
export function validateTables(tables: unknown): BackupTables {
  if (!isPlainObject(tables) || !hasExactKeys(tables, BACKUP_TABLE_NAMES)) throw invalidBackup("tables");
  const validated: Partial<Record<string, readonly BackupRow[]>> = {};
  for (const spec of BACKUP_TABLES) {
    const rows = tables[spec.name];
    if (!Array.isArray(rows)) throw invalidBackup(spec.name);
    const checked = rows.map((row, index) => validateRow(spec, index, row));
    const keys = new Set(checked.map((row) => row[spec.key]));
    if (keys.size !== checked.length) throw invalidBackup(`${spec.name}.${spec.key}`);
    validated[spec.name] = checked;
  }
  const result = validated as BackupTables;
  validateReferences(result);
  return result;
}
