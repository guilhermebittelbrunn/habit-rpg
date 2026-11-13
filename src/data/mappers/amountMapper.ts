import type { AmountRecord, LocalDate, QuestId } from "@/engine/types";
import type { SqlValue } from "../adapter";

/** Amounts are stored in thousandths of the goal's unit, so the backup keeps them as integers. */
export const AMOUNT_MILLI_PER_UNIT = 1000;

export interface AmountRow {
  quest_id: string;
  date: string;
  amount_milli: number;
}

export function amountToMilli(amount: number): number {
  return Math.round(amount * AMOUNT_MILLI_PER_UNIT);
}

export function rowToAmountRecord(row: AmountRow): AmountRecord {
  return {
    questId: row.quest_id as QuestId,
    date: row.date,
    amount: row.amount_milli / AMOUNT_MILLI_PER_UNIT,
  };
}

export const UPSERT_AMOUNT = `INSERT INTO quest_amounts (program_id, quest_id, date, amount_milli, updated_at)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (program_id, quest_id, date)
  DO UPDATE SET amount_milli = excluded.amount_milli, updated_at = excluded.updated_at`;

export function amountParams(
  input: { programId: number; questId: QuestId; date: LocalDate; amount: number },
  updatedAt: string,
): SqlValue[] {
  return [input.programId, input.questId, input.date, amountToMilli(input.amount), updatedAt];
}
