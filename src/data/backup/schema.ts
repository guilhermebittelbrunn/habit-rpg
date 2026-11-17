import {
  SESSION_LOG_DISTANCE_KM_MAX,
  SESSION_LOG_DISTANCE_KM_MIN,
  SESSION_LOG_MINUTES_MAX,
  SESSION_LOG_MINUTES_MIN,
  SESSION_LOG_SPEED_KMH_MAX,
  SESSION_LOG_SPEED_KMH_MIN,
} from "@/engine/constants";
import { ANCHORS, QUESTIONNAIRE_VERSION } from "@/engine/questionnaire";
import {
  DOSE_LEVELS,
  ENERGY_LEVELS,
  type LocalDate,
  PHASE_SCREENS,
  PILLARS,
  QUEST_ORIGINS,
  QUEST_STATUSES,
  RESET_TYPES,
  REVIEW_OUTCOMES,
  SKIP_REASONS,
  STREAK_CONTRACTS,
  XP_KINDS,
} from "@/engine/types";
import type { SqlValue } from "../adapter";
import { isSessionRowShape, METERS_PER_KM, SPEED_DECI_PER_KMH } from "../mappers/sessionMapper";
import { MIGRATIONS } from "../migrations";
import { SETTINGS_KEYS } from "../repositories/SettingsRepository";

export const BACKUP_FORMAT = "habit-rpg-backup";
export const BACKUP_FILE_PREFIX = "habit-rpg-";
export const BACKUP_FILE_SUFFIX = ".habitrpg.json";
/** The first schema version the app ever exported; older files cannot exist. */
export const BACKUP_MIN_SCHEMA_VERSION = 6;
export const CURRENT_SCHEMA_VERSION = Math.max(...MIGRATIONS.map((migration) => migration.version));

export const BACKUP_TABLE_NAMES = [
  "settings",
  "answers",
  "profiles",
  "programs",
  "quests_state",
  "plan_weeks",
  "completions",
  "weekly_reviews",
  "checkins",
  "skips",
  "quest_amounts",
  "quest_sessions",
  "xp_ledger",
] as const;
export type BackupTable = (typeof BACKUP_TABLE_NAMES)[number];

/** Settings that describe the person's data; `last_backup_at` describes this device and stays out. */
export const BACKUP_SETTINGS_KEYS = [SETTINGS_KEYS.language, SETTINGS_KEYS.anchorTimes] as const;

export type BackupValueCheck =
  | { kind: "localDate" }
  | { kind: "instant" }
  | { kind: "oneOf"; values: readonly (string | number)[] }
  | { kind: "questId" }
  | { kind: "jsonObject"; requiredKey?: string }
  | { kind: "weekItems" }
  | { kind: "setting" }
  | { kind: "range"; min: number; max?: number }
  | { kind: "references"; table: BackupTable; column: string };

export interface BackupColumn {
  name: string;
  type: "integer" | "text";
  nullable: boolean;
  checks?: readonly BackupValueCheck[];
}

export interface BackupTableSpec {
  name: BackupTable;
  /** Column used to order rows on export and to find duplicates. */
  key: string;
  columns: readonly BackupColumn[];
  /** Rule across the columns of a row, checked after each column passes. */
  rowCheck?: (row: Record<string, unknown>) => boolean;
}

const LOCAL_DATE: BackupValueCheck = { kind: "localDate" };
const INSTANT: BackupValueCheck = { kind: "instant" };
const QUEST_ID: BackupValueCheck = { kind: "questId" };
const PROGRAM_REF: BackupValueCheck = { kind: "references", table: "programs", column: "id" };

function integer(name: string, ...checks: BackupValueCheck[]): BackupColumn {
  return { name, type: "integer", nullable: false, checks };
}

function text(name: string, ...checks: BackupValueCheck[]): BackupColumn {
  return { name, type: "text", nullable: false, checks };
}

function nullable(column: BackupColumn): BackupColumn {
  return { ...column, nullable: true };
}

const ID = integer("id");
const PROGRAM_ID = integer("program_id", PROGRAM_REF);
const CREATED_AT = text("created_at", INSTANT);

/** One entry per table, in insert order (parents first); every column of the schema, nothing else. */
export const BACKUP_TABLES: readonly BackupTableSpec[] = [
  {
    name: "settings",
    key: "key",
    columns: [
      text("key", { kind: "oneOf", values: BACKUP_SETTINGS_KEYS }),
      text("value", { kind: "setting" }),
      text("updated_at", INSTANT),
    ],
  },
  {
    name: "answers",
    key: "id",
    columns: [
      ID,
      integer("questionnaire_version", { kind: "range", min: 1, max: QUESTIONNAIRE_VERSION }),
      text("payload", { kind: "jsonObject" }),
      CREATED_AT,
      integer("is_draft", { kind: "oneOf", values: [0] }),
    ],
  },
  {
    name: "profiles",
    key: "id",
    columns: [
      ID,
      integer("answers_id", { kind: "references", table: "answers", column: "id" }),
      ...PILLARS.map((pillar) => integer(`pillar_${pillar}`)),
      text("focus", { kind: "oneOf", values: PILLARS }),
      text("reset_type", { kind: "oneOf", values: RESET_TYPES }),
      integer("attribute_con"),
      integer("attribute_foc"),
      integer("attribute_dis"),
      integer("attribute_str"),
      integer("attribute_wis"),
      nullable(text("baseline", { kind: "jsonObject" })),
      CREATED_AT,
    ],
  },
  {
    name: "programs",
    key: "id",
    columns: [
      ID,
      integer("profile_id", { kind: "references", table: "profiles", column: "id" }),
      text("start_date", LOCAL_DATE),
      text("end_date", LOCAL_DATE),
      integer("dose_level", { kind: "oneOf", values: DOSE_LEVELS }),
      CREATED_AT,
      nullable(integer("streak_contract", { kind: "oneOf", values: STREAK_CONTRACTS })),
      nullable(text("commitment_signed_at", INSTANT)),
      nullable(text("phase_shown", { kind: "oneOf", values: PHASE_SCREENS })),
    ],
  },
  {
    name: "quests_state",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("quest_id", QUEST_ID),
      text("anchor", { kind: "oneOf", values: ANCHORS }),
      text("goal", { kind: "jsonObject", requiredKey: "kind" }),
      nullable(text("substitute")),
      text("start_date", LOCAL_DATE),
      text("status", { kind: "oneOf", values: QUEST_STATUSES }),
      nullable(text("status_since", LOCAL_DATE)),
      text("origin", { kind: "oneOf", values: QUEST_ORIGINS }),
    ],
  },
  {
    name: "plan_weeks",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      integer("week_number", { kind: "range", min: 1 }),
      text("start_date", LOCAL_DATE),
      text("items", { kind: "weekItems" }),
      CREATED_AT,
    ],
  },
  {
    name: "completions",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("quest_id", QUEST_ID),
      text("date", LOCAL_DATE),
      integer("minimal", { kind: "oneOf", values: [0, 1] }),
      CREATED_AT,
    ],
  },
  {
    name: "weekly_reviews",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      integer("week_number", { kind: "range", min: 1 }),
      text("quest_id", QUEST_ID),
      integer("done", { kind: "range", min: 0 }),
      integer("scheduled", { kind: "range", min: 0 }),
      nullable(integer("automaticity")),
      nullable(integer("liking")),
      text("outcome", { kind: "oneOf", values: REVIEW_OUTCOMES }),
      CREATED_AT,
    ],
  },
  {
    name: "checkins",
    key: "date",
    columns: [
      text("date", LOCAL_DATE),
      text("energy", { kind: "oneOf", values: ENERGY_LEVELS }),
      text("updated_at", INSTANT),
    ],
  },
  {
    name: "skips",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("quest_id", QUEST_ID),
      text("date", LOCAL_DATE),
      nullable(text("reason", { kind: "oneOf", values: SKIP_REASONS })),
      CREATED_AT,
    ],
  },
  {
    name: "quest_amounts",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("quest_id", QUEST_ID),
      text("date", LOCAL_DATE),
      integer("amount_milli", { kind: "range", min: 0 }),
      text("updated_at", INSTANT),
    ],
  },
  {
    name: "quest_sessions",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("quest_id", QUEST_ID),
      text("date", LOCAL_DATE),
      nullable(
        integer("minutes", { kind: "range", min: SESSION_LOG_MINUTES_MIN, max: SESSION_LOG_MINUTES_MAX }),
      ),
      nullable(
        integer("speed_deci_kmh", {
          kind: "range",
          min: SESSION_LOG_SPEED_KMH_MIN * SPEED_DECI_PER_KMH,
          max: SESSION_LOG_SPEED_KMH_MAX * SPEED_DECI_PER_KMH,
        }),
      ),
      nullable(
        integer("distance_m", {
          kind: "range",
          min: SESSION_LOG_DISTANCE_KM_MIN * METERS_PER_KM,
          max: SESSION_LOG_DISTANCE_KM_MAX * METERS_PER_KM,
        }),
      ),
      text("updated_at", INSTANT),
    ],
    rowCheck: isSessionRowShape,
  },
  {
    name: "xp_ledger",
    key: "id",
    columns: [
      ID,
      PROGRAM_ID,
      text("kind", { kind: "oneOf", values: XP_KINDS }),
      integer("amount"),
      text("date", LOCAL_DATE),
      nullable(text("quest_id", QUEST_ID)),
      nullable(integer("completion_id", { kind: "references", table: "completions", column: "id" })),
      nullable(integer("week_number")),
      nullable(integer("streak_days")),
      CREATED_AT,
    ],
  },
];

export type BackupRow = Readonly<Record<string, SqlValue>>;
export type BackupTables = Readonly<Record<BackupTable, readonly BackupRow[]>>;

export interface BackupDocument {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  /** ISO instant. */
  exportedAt: string;
  tables: BackupTables;
}

export interface BackupContentSummary {
  cycles: number;
  /** The latest program; null without any. */
  current: { startDate: LocalDate; endDate: LocalDate } | null;
  completions: number;
  lastCompletionOn: LocalDate | null;
  totalXp: number;
}
