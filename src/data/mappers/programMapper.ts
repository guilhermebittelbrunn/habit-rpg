import { plannedWeekItem } from "@/engine/planner";
import type { Anchor } from "@/engine/questionnaire";
import {
  type DoseLevel,
  PHASE_SCREENS,
  type PhaseScreen,
  type PlanGoal,
  type PlannedQuest,
  type ProgramInfo,
  type ProgramQuest,
  type QuestId,
  type QuestOrigin,
  type QuestStatus,
  type StreakContract,
  type SubstituteAction,
  type WeekItem,
  type WeekPlan,
} from "@/engine/types";
import type { SqlValue } from "../adapter";

export interface ProgramRow {
  id: number;
  profile_id: number;
  start_date: string;
  end_date: string;
  dose_level: number;
  streak_contract: number | null;
  commitment_signed_at: string | null;
  phase_shown: string | null;
  created_at: string;
}

export interface QuestStateRow {
  id: number;
  program_id: number;
  quest_id: string;
  anchor: string;
  goal: string;
  substitute: string | null;
  start_date: string;
  status: string;
  status_since: string | null;
  origin: string;
}

export interface PlanWeekRow {
  id: number;
  program_id: number;
  week_number: number;
  start_date: string;
  items: string;
  created_at: string;
}

/** What one quest asks for in a given week. */
export type PlanWeekItem = WeekItem;

export interface StoredProgram extends ProgramInfo {
  id: number;
  profileId: number;
  /** Instant the 66-day commitment was signed; null before signing. */
  commitmentSignedAt: string | null;
  /** Last phase screen shown for this program; null before Day 22. */
  phaseShown: PhaseScreen | null;
  createdAt: string;
}

export interface StoredQuestState extends ProgramQuest {
  id: number;
  programId: number;
}

export interface StoredPlanWeek extends WeekPlan {
  id: number;
  programId: number;
  createdAt: string;
}

export function plannedQuestToWeekItem(quest: PlannedQuest): PlanWeekItem {
  return plannedWeekItem(quest);
}

/** Parameters for `INSERT INTO quests_state`, in the column order the repositories use. */
export function programQuestToParams(programId: number, quest: ProgramQuest): SqlValue[] {
  return [
    programId,
    quest.questId,
    quest.anchor,
    JSON.stringify(quest.goal),
    quest.substitute,
    quest.startDate,
    quest.status,
    quest.statusSince,
    quest.origin,
  ];
}

function parsePhaseShown(value: string | null): PhaseScreen | null {
  return PHASE_SCREENS.find((phase) => phase === value) ?? null;
}

export function rowToStoredProgram(row: ProgramRow): StoredProgram {
  return {
    id: row.id,
    profileId: row.profile_id,
    startDate: row.start_date,
    endDate: row.end_date,
    doseLevel: row.dose_level as DoseLevel,
    streakContract: row.streak_contract as StreakContract | null,
    commitmentSignedAt: row.commitment_signed_at,
    phaseShown: parsePhaseShown(row.phase_shown),
    createdAt: row.created_at,
  };
}

export function rowToStoredQuestState(row: QuestStateRow): StoredQuestState {
  return {
    id: row.id,
    programId: row.program_id,
    questId: row.quest_id as QuestId,
    anchor: row.anchor as Anchor,
    goal: JSON.parse(row.goal) as PlanGoal,
    substitute: row.substitute as SubstituteAction | null,
    startDate: row.start_date,
    status: row.status as QuestStatus,
    statusSince: row.status_since,
    origin: row.origin as QuestOrigin,
  };
}

export function rowToStoredPlanWeek(row: PlanWeekRow): StoredPlanWeek {
  const items = JSON.parse(row.items) as (Omit<PlanWeekItem, "rampSteps"> & { rampSteps?: number })[];
  return {
    id: row.id,
    programId: row.program_id,
    weekNumber: row.week_number,
    startDate: row.start_date,
    // Items written before rampSteps existed have no approved ramp steps.
    items: items.map((item) => ({ ...item, rampSteps: item.rampSteps ?? 0 })),
    createdAt: row.created_at,
  };
}
