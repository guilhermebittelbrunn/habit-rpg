import type { DbAdapter } from "@/data/adapter";
import type { WeekItem } from "@/engine/types";

export const SEED_CREATED_AT = "2026-11-09T10:00:00.000Z";

export const SEED_WEEK_1: readonly WeekItem[] = [
  { questId: "water", goal: 2, frequency: 7, days: [0, 1, 2, 3, 4, 5, 6], flexible: false, rampSteps: 0 },
  { questId: "reading", goal: 5, frequency: 5, days: [0, 1, 2, 4, 5], flexible: false, rampSteps: 0 },
];

/** A profile and a program starting on 2026-11-09 with water and reading in week 1. Returns the program id. */
export async function seedProgram(db: DbAdapter, startDate = "2026-11-09"): Promise<number> {
  const { lastInsertRowId: answersId } = await db.run(
    "INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)",
    [1, "{}", SEED_CREATED_AT],
  );
  const { lastInsertRowId: profileId } = await db.run(
    `INSERT INTO profiles (answers_id, pillar_body, pillar_mind, pillar_rest, pillar_fuel, pillar_drive,
      pillar_connection, pillar_purpose, focus, reset_type, attribute_con, attribute_foc, attribute_dis,
      attribute_str, attribute_wis, baseline, created_at)
      VALUES (?, 60, 60, 60, 60, 45, 60, 60, 'drive', 'challenger', 50, 46, 48, 50, 50, NULL, ?)`,
    [answersId, SEED_CREATED_AT],
  );
  const { lastInsertRowId: programId } = await db.run(
    "INSERT INTO programs (profile_id, start_date, end_date, dose_level, created_at) VALUES (?, ?, ?, 2, ?)",
    [profileId, startDate, "2027-01-13", SEED_CREATED_AT],
  );
  for (const item of SEED_WEEK_1) {
    await db.run(
      `INSERT INTO quests_state (program_id, quest_id, anchor, goal, substitute, start_date)
        VALUES (?, ?, 'wake_up', ?, NULL, ?)`,
      [
        programId,
        item.questId,
        JSON.stringify({ kind: "amount", unit: "count", start: 1, target: 2 }),
        startDate,
      ],
    );
  }
  await db.run(
    "INSERT INTO plan_weeks (program_id, week_number, start_date, items, created_at) VALUES (?, 1, ?, ?, ?)",
    [programId, startDate, JSON.stringify(SEED_WEEK_1), SEED_CREATED_AT],
  );
  return programId;
}

export async function countRows(db: DbAdapter, table: string): Promise<number> {
  const row = await db.get<{ total: number }>(`SELECT COUNT(*) AS total FROM ${table}`);
  return row?.total ?? 0;
}
