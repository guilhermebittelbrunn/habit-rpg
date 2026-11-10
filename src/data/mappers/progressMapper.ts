import type {
  CompletionRecord,
  Energy,
  LocalDate,
  PastQuestReview,
  QuestId,
  ReviewOutcome,
  XpEntry,
  XpKind,
} from "@/engine/types";
import type { SqlValue } from "../adapter";

export interface CompletionRow {
  id: number;
  program_id: number;
  quest_id: string;
  date: string;
  minimal: number;
  created_at: string;
}

export interface StoredCompletion extends CompletionRecord {
  id: number;
  programId: number;
  createdAt: string;
}

export interface CheckinRow {
  date: string;
  energy: string;
}

export interface StoredCheckin {
  date: LocalDate;
  energy: Energy;
}

export interface WeeklyReviewRow {
  week_number: number;
  quest_id: string;
  done: number;
  scheduled: number;
  automaticity: number | null;
  liking: number | null;
  outcome: string;
}

export interface StoredQuestReview extends PastQuestReview {
  questId: QuestId;
  weekNumber: number;
  outcome: ReviewOutcome;
}

export interface XpLedgerRow {
  id: number;
  program_id: number;
  kind: string;
  amount: number;
  date: string;
  quest_id: string | null;
  completion_id: number | null;
  week_number: number | null;
  streak_days: number | null;
  created_at: string;
}

export interface StoredXpEntry extends XpEntry {
  id: number;
  programId: number;
  completionId: number | null;
  createdAt: string;
}

export function rowToStoredCompletion(row: CompletionRow): StoredCompletion {
  return {
    id: row.id,
    programId: row.program_id,
    questId: row.quest_id as QuestId,
    date: row.date,
    minimal: row.minimal === 1,
    createdAt: row.created_at,
  };
}

export function rowToStoredCheckin(row: CheckinRow): StoredCheckin {
  return { date: row.date, energy: row.energy as Energy };
}

export function rowToStoredQuestReview(row: WeeklyReviewRow): StoredQuestReview {
  return {
    questId: row.quest_id as QuestId,
    weekNumber: row.week_number,
    done: row.done,
    scheduled: row.scheduled,
    automaticity: row.automaticity,
    liking: row.liking,
    outcome: row.outcome as ReviewOutcome,
  };
}

export function rowToStoredXpEntry(row: XpLedgerRow): StoredXpEntry {
  return {
    id: row.id,
    programId: row.program_id,
    kind: row.kind as XpKind,
    amount: row.amount,
    date: row.date,
    questId: row.quest_id as QuestId | null,
    completionId: row.completion_id,
    weekNumber: row.week_number,
    streakDays: row.streak_days,
    createdAt: row.created_at,
  };
}

/** Parameters for `INSERT INTO xp_ledger`, in the column order the repositories use. */
export function xpEntryToParams(
  programId: number,
  entry: XpEntry,
  completionId: number | null,
  createdAt: string,
): SqlValue[] {
  return [
    programId,
    entry.kind,
    entry.amount,
    entry.date,
    entry.questId,
    completionId,
    entry.weekNumber,
    entry.streakDays,
    createdAt,
  ];
}

export const INSERT_XP_ENTRY = `INSERT INTO xp_ledger
  (program_id, kind, amount, date, quest_id, completion_id, week_number, streak_days, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
