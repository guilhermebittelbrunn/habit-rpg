import type { LocalDate, PhaseScreen, Plan, StreakContract } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import {
  type PlanWeekRow,
  type ProgramRow,
  plannedQuestToWeekItem,
  type QuestStateRow,
  rowToStoredPlanWeek,
  rowToStoredProgram,
  rowToStoredQuestState,
  type StoredPlanWeek,
  type StoredProgram,
  type StoredQuestState,
} from "../mappers/programMapper";

export type {
  PlanWeekItem,
  StoredPlanWeek,
  StoredProgram,
  StoredQuestState,
} from "../mappers/programMapper";

export interface CreateProgramInput {
  profileId: number;
  plan: Plan;
}

const FIRST_WEEK = 1;

const INSERT_PROGRAM = `INSERT INTO programs (profile_id, start_date, end_date, dose_level, created_at)
  VALUES (?, ?, ?, ?, ?)`;
const INSERT_QUEST_STATE = `INSERT INTO quests_state (program_id, quest_id, anchor, goal, substitute, start_date)
  VALUES (?, ?, ?, ?, ?, ?)`;
const INSERT_PLAN_WEEK = `INSERT INTO plan_weeks (program_id, week_number, start_date, items, created_at)
  VALUES (?, ?, ?, ?, ?)`;

/**
 * Writes the program, one state row per quest and week 1 on an open transaction. Callers that also write other
 * tables use it inside their own transaction, since the adapters do not nest transactions.
 */
export async function insertProgram(
  tx: DbAdapter,
  { profileId, plan }: CreateProgramInput,
  createdAt: string,
): Promise<number> {
  const { lastInsertRowId: programId } = await tx.run(INSERT_PROGRAM, [
    profileId,
    plan.startDate,
    plan.endDate,
    plan.doseLevel,
    createdAt,
  ]);
  for (const quest of plan.quests) {
    await tx.run(INSERT_QUEST_STATE, [
      programId,
      quest.questId,
      quest.anchor,
      JSON.stringify(quest.goal),
      quest.substitute,
      plan.startDate,
    ]);
  }
  await tx.run(INSERT_PLAN_WEEK, [
    programId,
    FIRST_WEEK,
    plan.startDate,
    JSON.stringify(plan.quests.map(plannedQuestToWeekItem)),
    createdAt,
  ]);
  return programId;
}

export class ProgramRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Writes the program, one state row per quest and week 1 in a single transaction. */
  async create(input: CreateProgramInput, now: Date): Promise<number> {
    try {
      return await this.db.transaction((tx) => insertProgram(tx, input, now.toISOString()));
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async getLatest(): Promise<StoredProgram | null> {
    const row = await this.db.get<ProgramRow>(
      `SELECT id, profile_id, start_date, end_date, dose_level, streak_contract, commitment_signed_at, phase_shown,
          created_at
        FROM programs ORDER BY id DESC LIMIT 1`,
    );
    return row ? rowToStoredProgram(row) : null;
  }

  /** Day 1 of the first program saved on the device; null before any program. */
  async getFirstStartDate(): Promise<LocalDate | null> {
    const row = await this.db.get<{ start_date: string }>(
      "SELECT start_date FROM programs ORDER BY id LIMIT 1",
    );
    return row?.start_date ?? null;
  }

  async getQuestStates(programId: number): Promise<StoredQuestState[]> {
    const rows = await this.db.all<QuestStateRow>(
      `SELECT id, program_id, quest_id, anchor, goal, substitute, start_date, status, status_since, origin
        FROM quests_state WHERE program_id = ? ORDER BY id`,
      [programId],
    );
    return rows.map(rowToStoredQuestState);
  }

  async getWeek(programId: number, weekNumber: number): Promise<StoredPlanWeek | null> {
    const row = await this.db.get<PlanWeekRow>(
      `SELECT id, program_id, week_number, start_date, items, created_at
        FROM plan_weeks WHERE program_id = ? AND week_number = ?`,
      [programId, weekNumber],
    );
    return row ? rowToStoredPlanWeek(row) : null;
  }

  async getWeeks(programId: number): Promise<StoredPlanWeek[]> {
    const rows = await this.db.all<PlanWeekRow>(
      `SELECT id, program_id, week_number, start_date, items, created_at
        FROM plan_weeks WHERE program_id = ? ORDER BY week_number`,
      [programId],
    );
    return rows.map(rowToStoredPlanWeek);
  }

  async setStreakContract(programId: number, contract: StreakContract): Promise<void> {
    try {
      await this.db.run("UPDATE programs SET streak_contract = ? WHERE id = ?", [contract, programId]);
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  /** Saves the streak contract and the 66-day commitment together, so a program never has one without the other. */
  async signContract(programId: number, contract: StreakContract, signedAt: Date): Promise<void> {
    try {
      await this.db.run("UPDATE programs SET streak_contract = ?, commitment_signed_at = ? WHERE id = ?", [
        contract,
        signedAt.toISOString(),
        programId,
      ]);
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async markPhaseShown(programId: number, phase: PhaseScreen): Promise<void> {
    try {
      await this.db.run("UPDATE programs SET phase_shown = ? WHERE id = ?", [phase, programId]);
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
