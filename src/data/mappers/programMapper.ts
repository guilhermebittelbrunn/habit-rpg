import type { Anchor } from "@/engine/questionnaire";
import type {
  DayOffset,
  DoseLevel,
  LocalDate,
  PlanGoal,
  PlannedQuest,
  QuestId,
  SubstituteAction,
} from "@/engine/types";

export interface ProgramRow {
  id: number;
  profile_id: number;
  start_date: string;
  end_date: string;
  dose_level: number;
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
export interface PlanWeekItem {
  questId: QuestId;
  /** Number in the goal's unit or minutes since 00:00; null for yes/no quests. */
  goal: number | null;
  frequency: number;
  days: readonly DayOffset[];
  flexible: boolean;
}

export interface StoredProgram {
  id: number;
  profileId: number;
  startDate: LocalDate;
  endDate: LocalDate;
  doseLevel: DoseLevel;
  createdAt: string;
}

export interface StoredQuestState {
  id: number;
  programId: number;
  questId: QuestId;
  anchor: Anchor;
  goal: PlanGoal;
  substitute: SubstituteAction | null;
  startDate: LocalDate;
}

export interface StoredPlanWeek {
  id: number;
  programId: number;
  weekNumber: number;
  startDate: LocalDate;
  items: readonly PlanWeekItem[];
  createdAt: string;
}

export function plannedQuestToWeekItem(quest: PlannedQuest): PlanWeekItem {
  return {
    questId: quest.questId,
    goal: quest.goal.kind === "yes_no" ? null : quest.goal.start,
    frequency: quest.frequency,
    days: quest.days,
    flexible: quest.flexible,
  };
}

export function rowToStoredProgram(row: ProgramRow): StoredProgram {
  return {
    id: row.id,
    profileId: row.profile_id,
    startDate: row.start_date,
    endDate: row.end_date,
    doseLevel: row.dose_level as DoseLevel,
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
  };
}

export function rowToStoredPlanWeek(row: PlanWeekRow): StoredPlanWeek {
  return {
    id: row.id,
    programId: row.program_id,
    weekNumber: row.week_number,
    startDate: row.start_date,
    items: JSON.parse(row.items) as PlanWeekItem[],
    createdAt: row.created_at,
  };
}
