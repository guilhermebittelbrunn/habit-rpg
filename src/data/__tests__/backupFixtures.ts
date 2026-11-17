import { BACKUP_FORMAT, type BackupDocument, type BackupTables, CURRENT_SCHEMA_VERSION } from "@/data/backup";

// Fictional values only: no number here comes from a real device or from Apple Health.
const GOAL = JSON.stringify({ kind: "amount", unit: "count", start: 1, target: 2 });
const WEEK_ITEMS = JSON.stringify([
  { questId: "water", goal: 2, frequency: 7, days: [0, 1, 2, 3, 4, 5, 6], flexible: false, rampSteps: 0 },
  { questId: "reading", goal: 5, frequency: 5, days: [0, 1, 2, 4, 5], flexible: false, rampSteps: 0 },
]);

function profile(id: number, answersId: number, baseline: string | null, createdAt: string) {
  return {
    id,
    answers_id: answersId,
    pillar_body: 60,
    pillar_mind: 55,
    pillar_rest: 50,
    pillar_fuel: 60,
    pillar_drive: 45,
    pillar_connection: 60,
    pillar_purpose: 58,
    focus: "drive",
    reset_type: "challenger",
    attribute_con: 50,
    attribute_foc: 46,
    attribute_dis: 48,
    attribute_str: 50,
    attribute_wis: 50,
    baseline,
    created_at: createdAt,
  };
}

/** Two cycles: one finished in October and one started on 2026-10-10, with history in every table. */
export function backupTablesFixture(): BackupTables {
  return {
    settings: [
      { key: "anchor_times", value: '{"wake_up":"06:45"}', updated_at: "2026-10-12T08:00:00.000Z" },
      { key: "language", value: "en", updated_at: "2026-08-01T09:00:00.000Z" },
    ],
    answers: [
      {
        id: 1,
        questionnaire_version: 1,
        payload: '{"A1":"neutral"}',
        created_at: "2026-08-01T09:00:00.000Z",
        is_draft: 0,
      },
      {
        id: 3,
        questionnaire_version: 1,
        payload: '{"A1":"moved"}',
        created_at: "2026-10-10T09:00:00.000Z",
        is_draft: 0,
      },
    ],
    profiles: [
      profile(
        1,
        1,
        JSON.stringify({ avgDailySteps: 5000, workoutsPerWeek: 1, avgSleepHours: 7 }),
        "2026-08-01T09:00:00.000Z",
      ),
      profile(2, 3, null, "2026-10-10T09:00:00.000Z"),
    ],
    programs: [
      {
        id: 1,
        profile_id: 1,
        start_date: "2026-08-01",
        end_date: "2026-10-05",
        dose_level: 2,
        created_at: "2026-08-01T09:00:00.000Z",
        streak_contract: 14,
        commitment_signed_at: "2026-08-01T09:05:00.000Z",
        phase_shown: "after",
      },
      {
        id: 2,
        profile_id: 2,
        start_date: "2026-10-10",
        end_date: "2026-12-14",
        dose_level: 3,
        created_at: "2026-10-10T09:00:00.000Z",
        streak_contract: null,
        commitment_signed_at: null,
        phase_shown: "building",
      },
    ],
    quests_state: [
      {
        id: 1,
        program_id: 1,
        quest_id: "water",
        anchor: "wake_up",
        goal: GOAL,
        substitute: null,
        start_date: "2026-08-01",
        status: "graduated",
        status_since: "2026-08-14",
        origin: "plan",
      },
      {
        id: 2,
        program_id: 2,
        quest_id: "water",
        anchor: "wake_up",
        goal: GOAL,
        substitute: null,
        start_date: "2026-10-10",
        status: "active",
        status_since: null,
        origin: "plan",
      },
      {
        id: 3,
        program_id: 2,
        quest_id: "reading",
        anchor: "dinner",
        goal: GOAL,
        substitute: null,
        start_date: "2026-10-10",
        status: "active",
        status_since: null,
        origin: "suggestion",
      },
    ],
    plan_weeks: [
      {
        id: 1,
        program_id: 1,
        week_number: 1,
        start_date: "2026-08-01",
        items: WEEK_ITEMS,
        created_at: "2026-08-01T09:00:00.000Z",
      },
      {
        id: 2,
        program_id: 2,
        week_number: 1,
        start_date: "2026-10-10",
        items: WEEK_ITEMS,
        created_at: "2026-10-10T09:00:00.000Z",
      },
    ],
    completions: [
      {
        id: 1,
        program_id: 1,
        quest_id: "water",
        date: "2026-08-01",
        minimal: 0,
        created_at: "2026-08-01T20:00:00.000Z",
      },
      {
        id: 2,
        program_id: 2,
        quest_id: "water",
        date: "2026-10-10",
        minimal: 0,
        created_at: "2026-10-10T20:00:00.000Z",
      },
      {
        id: 4,
        program_id: 2,
        quest_id: "reading",
        date: "2026-10-11",
        minimal: 1,
        created_at: "2026-10-11T21:00:00.000Z",
      },
    ],
    weekly_reviews: [
      {
        id: 1,
        program_id: 1,
        week_number: 1,
        quest_id: "water",
        done: 6,
        scheduled: 7,
        automaticity: 7,
        liking: 4,
        outcome: "advance",
        created_at: "2026-08-08T10:00:00.000Z",
      },
    ],
    checkins: [{ date: "2026-10-11", energy: "low", updated_at: "2026-10-11T07:00:00.000Z" }],
    skips: [
      {
        id: 1,
        program_id: 2,
        quest_id: "reading",
        date: "2026-10-10",
        reason: "no_time",
        created_at: "2026-10-10T22:00:00.000Z",
      },
    ],
    quest_amounts: [
      {
        id: 1,
        program_id: 2,
        quest_id: "water",
        date: "2026-10-11",
        amount_milli: 1250,
        updated_at: "2026-10-11T15:00:00.000Z",
      },
    ],
    quest_sessions: [
      {
        id: 1,
        program_id: 2,
        quest_id: "treadmill",
        date: "2026-10-11",
        minutes: 20,
        speed_deci_kmh: 60,
        distance_m: null,
        updated_at: "2026-10-11T18:00:00.000Z",
      },
      {
        id: 2,
        program_id: 2,
        quest_id: "treadmill",
        date: "2026-10-12",
        minutes: null,
        speed_deci_kmh: null,
        distance_m: 2350,
        updated_at: "2026-10-12T18:00:00.000Z",
      },
    ],
    xp_ledger: [
      {
        id: 1,
        program_id: 1,
        kind: "quest",
        amount: 25,
        date: "2026-08-01",
        quest_id: "water",
        completion_id: 1,
        week_number: null,
        streak_days: null,
        created_at: "2026-08-01T20:00:00.000Z",
      },
      {
        id: 2,
        program_id: 1,
        kind: "week",
        amount: 100,
        date: "2026-08-07",
        quest_id: null,
        completion_id: null,
        week_number: 1,
        streak_days: null,
        created_at: "2026-08-08T10:00:00.000Z",
      },
      {
        id: 3,
        program_id: 2,
        kind: "quest",
        amount: 25,
        date: "2026-10-10",
        quest_id: "water",
        completion_id: 2,
        week_number: null,
        streak_days: null,
        created_at: "2026-10-10T20:00:00.000Z",
      },
      {
        id: 5,
        program_id: 2,
        kind: "quest",
        amount: 12,
        date: "2026-10-11",
        quest_id: "reading",
        completion_id: 4,
        week_number: null,
        streak_days: null,
        created_at: "2026-10-11T21:00:00.000Z",
      },
    ],
  };
}

export const FIXTURE_EXPORTED_AT = "2026-10-12T08:30:00.000Z";

export function backupDocumentFixture(tables: BackupTables = backupTablesFixture()): BackupDocument {
  return {
    format: BACKUP_FORMAT,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: FIXTURE_EXPORTED_AT,
    tables,
  };
}

type MutableTables = Record<string, Record<string, unknown>[]>;

/** The fixture as JSON text after `change` edits a plain copy; for files the app must refuse. */
export function backupTextWith(
  change: (document: { [key: string]: unknown; tables: MutableTables }) => void,
): string {
  const document = JSON.parse(JSON.stringify(backupDocumentFixture()));
  change(document);
  return JSON.stringify(document);
}
