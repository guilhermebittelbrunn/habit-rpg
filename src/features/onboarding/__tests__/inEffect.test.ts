import { describe, expect, it } from "vitest";
import { plannerInputBuilder, signalsBuilder } from "@/engine/__tests__/fixtures/builders";
import { composePlan, currentDaysQuestion, type PlannerInput } from "@/engine/planner";
import type { QuestSelection } from "@/engine/types";
import { isAnchorInEffect, isCurrentDaysInEffect, type QuestInEffect } from "../inEffect";

const planInput: PlannerInput = plannerInputBuilder({
  signals: signalsBuilder({ anchors: ["wake_up", "breakfast"] }),
});

/** Nothing answered and no anchor chosen: what the screen marks comes from the suggestion. */
const MEDITATE: QuestSelection = { questId: "meditate", step: "area", score: 0.5 };
const READING: QuestSelection = { questId: "reading", step: "area", score: 0.5 };
const suggested: readonly QuestSelection[] = [MEDITATE, READING];

function questsOf(selection: readonly QuestSelection[]): QuestInEffect[] {
  const plan = composePlan(planInput, selection);
  return plan.quests.map((planned) => ({
    planned,
    currentDays: currentDaysQuestion(planInput, plan, selection, planned.questId),
  }));
}

function meditate(quests: readonly QuestInEffect[]): QuestInEffect {
  const found = quests.find((quest) => quest.planned.questId === "meditate");
  if (!found) throw new Error("meditate is not in the plan");
  return found;
}

function suggestedDays(quests: readonly QuestInEffect[]): number {
  const question = meditate(quests).currentDays;
  if (!question) throw new Error("meditate should ask the current days");
  return question.value;
}

describe("toque no valor que já está em vigor no plano", () => {
  it("a sugestão de dias, sem resposta gravada, conta como em vigor", () => {
    const quests = questsOf(suggested);
    const days = suggestedDays(quests);

    expect(MEDITATE).not.toHaveProperty("currentDays");
    expect(isCurrentDaysInEffect(quests, "meditate", days)).toBe(true);
  });

  it("outra quantidade de dias não está em vigor", () => {
    const quests = questsOf(suggested);

    expect(isCurrentDaysInEffect(quests, "meditate", suggestedDays(quests) + 1)).toBe(false);
  });

  it("a resposta gravada passa a ser a que está em vigor", () => {
    const answered = questsOf([{ ...MEDITATE, currentDays: 3 }, READING]);

    expect(isCurrentDaysInEffect(answered, "meditate", 3)).toBe(true);
    expect(isCurrentDaysInEffect(answered, "meditate", 0)).toBe(false);
  });

  it("resposta gravada acima do máximo conta como o máximo, que é o chip marcado", () => {
    const question = meditate(questsOf(suggested)).currentDays;
    if (!question) throw new Error("meditate should ask the current days");
    const answered = questsOf([{ ...MEDITATE, currentDays: question.max + 1 }, READING]);

    expect(isCurrentDaysInEffect(answered, "meditate", question.max)).toBe(true);
    expect(isCurrentDaysInEffect(answered, "meditate", question.max + 1)).toBe(false);
  });

  it("quest que não pergunta os dias nunca tem valor em vigor", () => {
    const quests = questsOf(suggested);

    expect(quests.find((quest) => quest.planned.questId === "reading")?.currentDays).toBeNull();
    expect(isCurrentDaysInEffect(quests, "reading", 0)).toBe(false);
  });

  it("a âncora padrão, sem escolha gravada, conta como em vigor e outra não", () => {
    const quests = questsOf(suggested);
    const { anchor } = meditate(quests).planned;
    const other = anchor === "wake_up" ? "breakfast" : "wake_up";

    expect(MEDITATE).not.toHaveProperty("anchor");
    expect(isAnchorInEffect(quests, "meditate", anchor)).toBe(true);
    expect(isAnchorInEffect(quests, "meditate", other)).toBe(false);
  });

  it("quest fora do plano nunca tem valor em vigor", () => {
    const quests = questsOf(suggested);

    expect(isCurrentDaysInEffect(quests, "push_ups", 0)).toBe(false);
    expect(isAnchorInEffect(quests, "push_ups", "wake_up")).toBe(false);
  });
});
