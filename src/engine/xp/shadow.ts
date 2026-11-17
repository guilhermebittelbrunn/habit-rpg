import { addDays } from "../calendar";
import { QUEST_BY_VICE, SHADOW_STAGE_STARTS, SHADOW_STAGES_BACK_ON_RESET } from "../constants";
import { programQuestOf } from "../progression/day";
import type { Vice } from "../questionnaire/options";
import {
  type CompletionRecord,
  type LocalDate,
  type ProgramInfo,
  type ProgramQuest,
  type QuestId,
  SHADOW_STAGES,
  type ShadowChange,
  type ShadowStage,
  type ViceShadow,
  type WeekPlan,
  type WeekReviewResult,
} from "../types";
import { lastStreak, questStreakSteps, type StreakStep } from "./streaks";

/** The vice a quest fights, when that vice was marked; with two, the first marked one. */
export function viceOfQuest(questId: QuestId, vices: readonly Vice[]): Vice | null {
  return vices.find((vice) => QUEST_BY_VICE[vice] === questId) ?? null;
}

function stageIndexFor(streak: number): number {
  let index = 0;
  SHADOW_STAGES.forEach((stage, candidate) => {
    if (streak >= SHADOW_STAGE_STARTS[stage]) index = candidate;
  });
  return index;
}

export function shadowStageFor(streak: number): ShadowStage {
  return SHADOW_STAGES[stageIndexFor(streak)] ?? "strong";
}

/**
 * Each time the streak resets, the shadow goes back one stage from where it stood, and that stage is a floor
 * until the next reset. A miss with the streak already at 0 is not a new reset.
 */
function stageAfter(steps: readonly StreakStep[]): ShadowStage {
  let floor = 0;
  let stage = 0;
  let previous = 0;
  for (const { streak } of steps) {
    if (previous > 0 && streak === 0) floor = Math.max(0, stage - SHADOW_STAGES_BACK_ON_RESET);
    stage = Math.max(stageIndexFor(streak), floor);
    previous = streak;
  }
  return SHADOW_STAGES[stage] ?? "strong";
}

export interface ViceShadowInput {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  quest: ProgramQuest;
  completions: readonly CompletionRecord[];
  vices: readonly Vice[];
  today: LocalDate;
}

/**
 * The shadow of a vice quest on `today`; null when the quest fights no marked vice or left the plan for good
 * (graduated, removed, finished). A paused quest keeps its shadow, since it can come back.
 */
export function viceShadow(input: ViceShadowInput): ViceShadow | null {
  if (input.quest.status !== "active" && input.quest.status !== "paused") return null;
  const vice = viceOfQuest(input.quest.questId, input.vices);
  if (vice === null) return null;
  const steps = questStreakSteps({ ...input, questId: input.quest.questId });
  const stage = stageAfter(steps);
  const streak = lastStreak(steps);
  const next = SHADOW_STAGES[SHADOW_STAGES.indexOf(stage) + 1];
  return {
    questId: input.quest.questId,
    vice,
    stage,
    streak,
    toNextStage: next === undefined ? null : SHADOW_STAGE_STARTS[next] - streak,
  };
}

export interface ShadowChangesInput {
  program: ProgramInfo;
  weeks: readonly WeekPlan[];
  quests: readonly ProgramQuest[];
  completions: readonly CompletionRecord[];
  vices: readonly Vice[];
  /** The reviewed week. */
  week: WeekPlan;
  lastDay: LocalDate;
}

/**
 * Shadows of the reviewed week's active vice quests whose stage at the week's last occurrence differs from the
 * stage before the week. The week is closed, so its last occurrence without a completion counts as a miss.
 */
export function shadowChanges(input: ShadowChangesInput): ShadowChange[] {
  const changes: ShadowChange[] = [];
  for (const item of input.week.items) {
    if (programQuestOf(input.quests, item.questId).status !== "active") continue;
    const vice = viceOfQuest(item.questId, input.vices);
    if (vice === null) continue;
    const steps = questStreakSteps({
      ...input,
      questId: item.questId,
      today: addDays(input.lastDay, 1),
    }).filter((step) => step.date <= input.lastDay);
    const from = stageAfter(steps.filter((step) => step.date < input.week.startDate));
    const to = stageAfter(steps);
    if (from !== to) changes.push({ questId: item.questId, vice, from, to });
  }
  return changes;
}

/** Drops the changes of quests that graduate in the review: their shadow is gone. */
export function visibleShadowChanges(
  changes: readonly ShadowChange[],
  result: WeekReviewResult,
): ShadowChange[] {
  const graduated = new Set(
    result.statusChanges.filter((change) => change.status === "graduated").map((change) => change.questId),
  );
  return changes.filter((change) => !graduated.has(change.questId));
}
