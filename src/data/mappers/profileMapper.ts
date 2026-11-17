import {
  HEALTH_DATA_SOURCES,
  type HealthBaselineInput,
  type HealthDataSource,
  type Pillar,
  type Profile,
  type ResetType,
} from "@/engine/types";
import type { SqlValue } from "../adapter";

export interface ProfileRow {
  id: number;
  answers_id: number;
  pillar_body: number;
  pillar_mind: number;
  pillar_rest: number;
  pillar_fuel: number;
  pillar_drive: number;
  pillar_connection: number;
  pillar_purpose: number;
  focus: string;
  reset_type: string;
  attribute_con: number;
  attribute_foc: number;
  attribute_dis: number;
  attribute_str: number;
  attribute_wis: number;
  baseline: string | null;
  created_at: string;
}

export interface StoredProfile {
  id: number;
  answersId: number;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  /** Where the baseline came from; null without a baseline. */
  healthSource: HealthDataSource | null;
  createdAt: string;
}

export const PROFILE_COLUMNS = [
  "answers_id",
  "pillar_body",
  "pillar_mind",
  "pillar_rest",
  "pillar_fuel",
  "pillar_drive",
  "pillar_connection",
  "pillar_purpose",
  "focus",
  "reset_type",
  "attribute_con",
  "attribute_foc",
  "attribute_dis",
  "attribute_str",
  "attribute_wis",
  "baseline",
  "created_at",
] as const;

export function profileToParams(
  answersId: number,
  profile: Profile,
  baseline: HealthBaselineInput | null,
  healthSource: HealthDataSource | null,
  createdAt: string,
): SqlValue[] {
  const { pillars, day1Attributes } = profile;
  return [
    answersId,
    pillars.body,
    pillars.mind,
    pillars.rest,
    pillars.fuel,
    pillars.drive,
    pillars.connection,
    pillars.purpose,
    profile.focus,
    profile.resetType,
    day1Attributes.CON,
    day1Attributes.FOC,
    day1Attributes.DIS,
    day1Attributes.STR,
    day1Attributes.WIS,
    baseline === null
      ? null
      : JSON.stringify(healthSource === null ? baseline : { ...baseline, source: healthSource }),
    createdAt,
  ];
}

// Every baseline saved before the source was recorded came from the simulated provider.
const LEGACY_BASELINE_SOURCE: HealthDataSource = "simulated";

function parseBaseline(text: string | null): Pick<StoredProfile, "baseline" | "healthSource"> {
  if (text === null) return { baseline: null, healthSource: null };
  const { source, ...baseline } = JSON.parse(text) as HealthBaselineInput & { source?: unknown };
  const healthSource = HEALTH_DATA_SOURCES.find((known) => known === source) ?? LEGACY_BASELINE_SOURCE;
  return { baseline, healthSource };
}

export function rowToStoredProfile(row: ProfileRow): StoredProfile {
  return {
    id: row.id,
    answersId: row.answers_id,
    profile: {
      pillars: {
        body: row.pillar_body,
        mind: row.pillar_mind,
        rest: row.pillar_rest,
        fuel: row.pillar_fuel,
        drive: row.pillar_drive,
        connection: row.pillar_connection,
        purpose: row.pillar_purpose,
      },
      focus: row.focus as Pillar,
      resetType: row.reset_type as ResetType,
      day1Attributes: {
        CON: row.attribute_con,
        FOC: row.attribute_foc,
        DIS: row.attribute_dis,
        STR: row.attribute_str,
        WIS: row.attribute_wis,
      },
    },
    ...parseBaseline(row.baseline),
    createdAt: row.created_at,
  };
}
