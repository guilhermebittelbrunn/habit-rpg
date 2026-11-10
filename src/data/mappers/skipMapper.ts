import type { QuestId, SkipReason, SkipRecord } from "@/engine/types";

export interface SkipRow {
  id: number;
  program_id: number;
  quest_id: string;
  date: string;
  reason: string | null;
  created_at: string;
}

export interface StoredSkip extends SkipRecord {
  id: number;
  programId: number;
  createdAt: string;
}

export function rowToStoredSkip(row: SkipRow): StoredSkip {
  return {
    id: row.id,
    programId: row.program_id,
    questId: row.quest_id as QuestId,
    date: row.date,
    reason: row.reason as SkipReason | null,
    createdAt: row.created_at,
  };
}
