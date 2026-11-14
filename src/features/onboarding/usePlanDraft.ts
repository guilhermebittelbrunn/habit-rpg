import { useMemo, useState } from "react";
import { QUEST_CATALOG } from "@/engine/catalog";
import {
  anchorOptions,
  canRemoveQuest,
  clampStartDate,
  composePlan,
  currentDaysQuestion,
  obstaclePlan,
  questAlternatives,
  removeQuest,
  selectQuests,
  setQuestAnchor,
  setQuestCurrentDays,
  swapQuest,
} from "@/engine/planner";
import type { Anchor } from "@/engine/questionnaire";
import type {
  CurrentDaysQuestion,
  LocalDate,
  ObstaclePlan,
  Pillar,
  Plan,
  PlannedQuest,
  QuestId,
  QuestSelection,
} from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { useOnboardingSession } from "@/state/onboarding";
import { toErrorCode } from "../app/toErrorCode";
import { useCurrentDate } from "../app/useCurrentDate";
import { isAnchorInEffect, isCurrentDaysInEffect } from "./inEffect";
import { type OnboardingInputs, useOnboardingInputs } from "./useOnboardingInputs";

export interface PlanDraftQuest {
  planned: PlannedQuest;
  pillar: Pillar;
  obstacle: ObstaclePlan;
  /** Same-pillar swaps, at most two. */
  alternatives: readonly QuestId[];
  canRemove: boolean;
  /** "Do you already do this?"; null when the quest does not ask. */
  currentDays: CurrentDaysQuestion | null;
}

export interface ReadyPlanDraft {
  status: "ready";
  inputs: OnboardingInputs;
  selection: readonly QuestSelection[];
  plan: Plan;
  quests: readonly PlanDraftQuest[];
  anchorOptions: readonly Anchor[];
  /** The person changed the suggested plan. */
  isEdited: boolean;
  editErrorCode: ErrorCode | null;
  swap(from: QuestId, to: QuestId): void;
  remove(questId: QuestId): void;
  /** Picking the anchor already in effect changes nothing. */
  setAnchor(questId: QuestId, anchor: Anchor): void;
  /** Picking the days already in effect, answered or suggested, changes nothing. */
  setCurrentDays(questId: QuestId, days: number): void;
  restore(): void;
}

export type PlanDraft =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode; retry(): void }
  | ReadyPlanDraft;

type Composed =
  | { ok: true; selection: readonly QuestSelection[]; plan: Plan; quests: readonly PlanDraftQuest[] }
  | { ok: false; errorCode: ErrorCode };

function pillarOf(questId: QuestId): Pillar {
  const quest = QUEST_CATALOG.find((candidate) => candidate.id === questId);
  if (!quest) throw new Error(`Unknown quest: ${questId}`);
  return quest.pillar;
}

function compose(
  inputs: OnboardingInputs,
  edited: readonly QuestSelection[] | null,
  today: LocalDate,
  startDate: LocalDate | null,
): Composed {
  try {
    const selection = edited ?? selectQuests(inputs.planner);
    const plan = composePlan(
      { ...inputs.planner, startDate: clampStartDate(today, startDate ?? today) },
      selection,
    );
    const quests = plan.quests.map((planned) => ({
      planned,
      pillar: pillarOf(planned.questId),
      obstacle: obstaclePlan(planned.questId, inputs.planner.signals),
      alternatives: questAlternatives(inputs.planner, selection, planned.questId),
      canRemove: canRemoveQuest(selection, planned.questId),
      currentDays: currentDaysQuestion(inputs.planner, plan, selection, planned.questId),
    }));
    return { ok: true, selection, plan, quests };
  } catch (error) {
    return { ok: false, errorCode: toErrorCode(error) };
  }
}

/** The plan shown in the if-then and review screens, with the review edits and the picked Day 1 kept for the session. */
export function usePlanDraft(): PlanDraft {
  const inputs = useOnboardingInputs();
  const edited = useOnboardingSession((state) => state.selection);
  const setSelection = useOnboardingSession((state) => state.setSelection);
  const startDate = useOnboardingSession((state) => state.startDate);
  const today = useCurrentDate();
  const [editErrorCode, setEditErrorCode] = useState<ErrorCode | null>(null);
  const ready = inputs.status === "ready" ? inputs : null;
  const composed = useMemo(
    () => (ready ? compose(ready, edited, today, startDate) : null),
    [ready, edited, today, startDate],
  );

  if (inputs.status !== "ready" || !composed)
    return inputs.status === "error" ? inputs : { status: "loading" };
  if (!composed.ok)
    return { status: "error", errorCode: composed.errorCode, retry: () => setSelection(null) };

  const { selection } = composed;
  const edit = (change: () => readonly QuestSelection[]) => {
    try {
      setSelection(change());
      setEditErrorCode(null);
    } catch (error) {
      setEditErrorCode(toErrorCode(error));
    }
  };

  return {
    status: "ready",
    inputs,
    selection,
    plan: composed.plan,
    quests: composed.quests,
    anchorOptions: anchorOptions(inputs.planner.signals),
    isEdited: edited !== null,
    editErrorCode,
    swap: (from, to) => edit(() => swapQuest(inputs.planner, selection, from, to)),
    remove: (questId) => edit(() => removeQuest(selection, questId)),
    setAnchor: (questId, anchor) =>
      isAnchorInEffect(composed.quests, questId, anchor)
        ? setEditErrorCode(null)
        : edit(() => setQuestAnchor(inputs.planner.signals, selection, questId, anchor)),
    setCurrentDays: (questId, days) =>
      isCurrentDaysInEffect(composed.quests, questId, days)
        ? setEditErrorCode(null)
        : edit(() => setQuestCurrentDays(selection, questId, days)),
    restore: () => {
      setSelection(null);
      setEditErrorCode(null);
    },
  };
}
