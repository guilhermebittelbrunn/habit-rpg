import type { LocalDate } from "@/engine/types";
import type { BackupContentSummary, BackupRow, BackupTables } from "./schema";

function latestBy(rows: readonly BackupRow[], column: string): BackupRow | null {
  let latest: BackupRow | null = null;
  for (const row of rows) {
    const value = row[column];
    const current = latest?.[column];
    if (
      value !== null &&
      value !== undefined &&
      (current === undefined || current === null || value > current)
    ) {
      latest = row;
    }
  }
  return latest;
}

/** Cycles, completions, the last completion, XP and the dates of the latest program, across every program. */
export function summarizeBackup(tables: BackupTables): BackupContentSummary {
  const program = latestBy(tables.programs, "id");
  const lastCompletion = latestBy(tables.completions, "date");
  return {
    cycles: tables.programs.length,
    current: program
      ? { startDate: program.start_date as LocalDate, endDate: program.end_date as LocalDate }
      : null,
    completions: tables.completions.length,
    lastCompletionOn: lastCompletion ? (lastCompletion.date as LocalDate) : null,
    totalXp: tables.xp_ledger.reduce((total, row) => total + (row.amount as number), 0),
  };
}
