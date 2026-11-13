import type { AmountRecord, LocalDate, QuestId } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import { type AmountRow, amountParams, rowToAmountRecord, UPSERT_AMOUNT } from "../mappers/amountMapper";

export interface SetAmountInput {
  programId: number;
  questId: QuestId;
  date: LocalDate;
  /** The day's total, in the goal's unit. */
  amount: number;
}

export class AmountRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Amounts recorded on a day of the program. */
  async listOn(programId: number, date: LocalDate): Promise<AmountRecord[]> {
    const rows = await this.db.all<AmountRow>(
      `SELECT quest_id, date, amount_milli FROM quest_amounts
        WHERE program_id = ? AND date = ? ORDER BY id`,
      [programId, date],
    );
    return rows.map(rowToAmountRecord);
  }

  /** Writes the day's total of a quest, replacing the previous one. */
  async set(input: SetAmountInput, now: Date): Promise<void> {
    try {
      await this.db.run(UPSERT_AMOUNT, amountParams(input, now.toISOString()));
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
