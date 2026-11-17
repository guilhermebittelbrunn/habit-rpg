import {
  BASE_QUESTS,
  BEDTIME_QUEST,
  ENVIRONMENT_QUEST,
  FOCUS_QUEST_COUNT,
  LOW_IMPACT_MOVEMENT_QUEST,
  LOW_IMPACT_RESTRICTIONS,
  MOVEMENT_QUEST,
  MOVEMENT_SLOT_TRAINING_DAYS,
  PILLAR_BY_AREA,
  QUEST_BY_VICE,
  QUEST_LIMIT_BY_DOSE,
  QUESTS_PER_AREA,
  STEP_RESTRICTED_QUESTS,
  TREADMILL_QUEST,
  VICE_QUEST_LIMIT,
  WAKE_QUEST,
} from "../constants";
import type { Pillar, Quest, QuestId, QuestionnaireSignals, QuestSelection } from "../types";
import {
  areaPillarsOf,
  coveredAttributes,
  eligibleQuests,
  type PlannerInput,
  questById,
  validatePlannerInput,
} from "./context";
import { computeDoseLevel } from "./dose";
import { planGoal, questMinutes } from "./goals";
import { preferredQuests } from "./preferred";
import { scoreQuest } from "./score";

/** Steps 1 to 6 of the plan assembly: base, sleep, movement, focus, other areas, vices and the cut. */
export function selectQuests(input: PlannerInput): readonly QuestSelection[] {
  validatePlannerInput(input);
  const { signals, profile } = input;
  const dose = computeDoseLevel(signals, profile.resetType);
  const eligible = eligibleQuests(input);
  const areaPillars = areaPillarsOf(signals);
  const selected: QuestSelection[] = [];

  const isSelected = (id: QuestId) => selected.some((item) => item.questId === id);
  const isEligible = (id: QuestId) => eligible.some((quest) => quest.id === id);
  const score = (quest: Quest) =>
    scoreQuest(quest, {
      profile,
      areaPillars,
      covered: coveredAttributes(selected.map((item) => item.questId)),
      modalities: signals.modalities,
    });

  const preferred = preferredQuests(signals, eligible).map(questById);
  const isCandidate = (quest: Quest, pillar: Pillar) =>
    quest.pillar === pillar && !isSelected(quest.id) && !STEP_RESTRICTED_QUESTS.includes(quest.id);

  // The quest an area answer points to wins its pillar's pick before any score is compared.
  const pickBest = (pillar: Pillar, step: "focus" | "area") => {
    const favorite = preferred.find((quest) => isCandidate(quest, pillar));
    if (favorite) {
      selected.push({ questId: favorite.id, step, score: score(favorite) });
      return;
    }
    let best: { quest: Quest; score: number } | null = null;
    for (const quest of eligible) {
      if (!isCandidate(quest, pillar)) continue;
      const candidateScore = score(quest);
      if (best === null || candidateScore > best.score) best = { quest, score: candidateScore };
    }
    if (best) selected.push({ questId: best.quest.id, step, score: best.score });
  };

  for (const id of BASE_QUESTS) selected.push({ questId: id, step: "base", score: null });

  if (signals.sleepHelp !== "no") selected.push({ questId: WAKE_QUEST, step: "sleep", score: null });
  if (signals.sleepHelp === "sleep_more")
    selected.push({ questId: BEDTIME_QUEST, step: "sleep", score: null });

  const movement = movementQuest(signals, isEligible);
  if (movement && isEligible(movement)) selected.push({ questId: movement, step: "movement", score: null });

  for (let pick = 0; pick < FOCUS_QUEST_COUNT; pick++) pickBest(profile.focus, "focus");

  for (const { area } of signals.areas) {
    const pillar = PILLAR_BY_AREA[area];
    if (pillar === profile.focus) continue;
    for (let pick = 0; pick < QUESTS_PER_AREA; pick++) pickBest(pillar, "area");
  }

  const viceQuests = [...new Set(signals.vices.map((vice) => QUEST_BY_VICE[vice]))]
    .filter((id) => !isSelected(id) && isEligible(id))
    .slice(0, VICE_QUEST_LIMIT);
  for (const id of viceQuests) selected.push({ questId: id, step: "vice", score: score(questById(id)) });
  if (viceQuests.length > 0 && isEligible(ENVIRONMENT_QUEST) && !isSelected(ENVIRONMENT_QUEST)) {
    selected.push({
      questId: ENVIRONMENT_QUEST,
      step: "environment",
      score: score(questById(ENVIRONMENT_QUEST)),
    });
  }

  const questLimit = QUEST_LIMIT_BY_DOSE[dose];
  const minutesOf = (item: QuestSelection) => questMinutes(planGoal(questById(item.questId), dose, input));
  const totalMinutes = () => selected.reduce((sum, item) => sum + minutesOf(item), 0);
  while (selected.length > questLimit || totalMinutes() > signals.dailyMinutes) {
    const victim = lowestScoreIndex(selected);
    if (victim === -1) break;
    selected.splice(victim, 1);
    dropEnvironmentWithoutVice(selected);
  }
  return selected;
}

/** Eligibility already asks for a treadmill at home and a walking kind of exercise in B7. */
function movementQuest(signals: QuestionnaireSignals, isEligible: (id: QuestId) => boolean): QuestId | null {
  if (signals.trainingDays !== MOVEMENT_SLOT_TRAINING_DAYS) return null;
  const lowImpact = signals.restrictions.some((restriction) => LOW_IMPACT_RESTRICTIONS.includes(restriction));
  if (lowImpact) return LOW_IMPACT_MOVEMENT_QUEST;
  return isEligible(TREADMILL_QUEST) ? TREADMILL_QUEST : MOVEMENT_QUEST;
}

// Adjusting the environment only supports a vice quest; once the cut or the review removes the last one, it goes
// too. Matched by id, so a quest swapped in for it during review is not mistaken for it.
export function dropEnvironmentWithoutVice(selection: QuestSelection[]): void {
  if (selection.some((item) => item.step === "vice")) return;
  const environment = selection.findIndex((item) => item.questId === ENVIRONMENT_QUEST);
  if (environment !== -1) selection.splice(environment, 1);
}

/** Index of the cuttable quest with the lowest score; on a tie, the one that came in last. -1 when none can go. */
function lowestScoreIndex(selection: readonly QuestSelection[]): number {
  let victim = -1;
  let lowest = Number.POSITIVE_INFINITY;
  selection.forEach((item, index) => {
    if (item.score !== null && item.score <= lowest) {
      victim = index;
      lowest = item.score;
    }
  });
  return victim;
}
