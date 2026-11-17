import { invalidBackup, isPlainObject } from "./validate";

export type BackupUpgrade = (tables: Record<string, unknown>) => Record<string, unknown>;

/**
 * Key n turns the tables of a version n backup into version n + 1. Every migration that changes the schema
 * needs its step here, so files exported before it can still be imported.
 */
export const BACKUP_UPGRADES: Readonly<Record<number, BackupUpgrade>> = {
  6: (tables) => ({
    ...tables,
    programs: Array.isArray(tables.programs)
      ? tables.programs.map((row) => (isPlainObject(row) ? { ...row, commitment_signed_at: null } : row))
      : tables.programs,
  }),
  7: (tables) => ({ ...tables, quest_amounts: [] }),
  8: (tables) => ({
    ...tables,
    programs: Array.isArray(tables.programs)
      ? tables.programs.map((row) => (isPlainObject(row) ? { ...row, phase_shown: null } : row))
      : tables.programs,
  }),
  9: (tables) => ({ ...tables, quest_sessions: [] }),
};

/** Runs the steps from `from` up to `to`, in order; a missing step means the file cannot be read. */
export function upgradeTables(
  tables: Record<string, unknown>,
  from: number,
  to: number,
  upgrades: Readonly<Record<number, BackupUpgrade>> = BACKUP_UPGRADES,
): Record<string, unknown> {
  let upgraded = tables;
  for (let version = from; version < to; version += 1) {
    const step = upgrades[version];
    if (!step) throw invalidBackup(`schemaVersion ${version}`);
    upgraded = step(upgraded);
  }
  return upgraded;
}
