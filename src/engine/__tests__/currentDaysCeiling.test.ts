import { describe, expect, it } from "vitest";
import { QUEST_CATALOG } from "@/engine/catalog";
import { DAYS_PER_WEEK } from "@/engine/constants";
import {
  asksCurrentDays,
  composePlan,
  currentDaysQuestion,
  type PlannerInput,
  setQuestCurrentDays,
} from "@/engine/planner";
import type { DoseLevel, Plan, QuestId, QuestionnaireSignals, QuestSelection } from "@/engine/types";
import { plannerInputBuilder, signalsBuilder } from "./fixtures/builders";

const SIGNALS_BY_DOSE: Record<DoseLevel, Partial<QuestionnaireSignals>> = {
  1: { challenge: "light", discipline: "stuck_on_basics", confidence: 1 },
  2: {},
  3: { challenge: "hard", discipline: "disciplined", confidence: 7 },
  4: { challenge: "max", discipline: "high_performance", confidence: 10 },
};

const ASKING_QUESTS = QUEST_CATALOG.filter(asksCurrentDays).map((quest) => quest.id);

function inputFor(dose: DoseLevel, startDate: string): PlannerInput {
  return plannerInputBuilder({
    signals: signalsBuilder({
      ...SIGNALS_BY_DOSE[dose],
      equipment: ["gym", "bike", "pool", "treadmill"],
      modalities: ["treadmill"],
    }),
    startDate,
  });
}

function frequencyOf(plan: Plan, questId: QuestId): number {
  const found = plan.quests.find((item) => item.questId === questId);
  if (!found) throw new Error(`${questId} is not in the plan`);
  return found.frequency;
}

const CASES = ([1, 2, 3, 4] as const).flatMap((dose) =>
  ["2026-11-09", "2026-11-13", "2026-11-15"].flatMap((startDate) =>
    ASKING_QUESTS.map((questId) => ({ dose, startDate, questId })),
  ),
);

describe("o teto da pergunta é o mesmo teto que a montagem do plano usa", () => {
  it.each(CASES)("$questId, dose $dose, início $startDate", ({ dose, startDate, questId }) => {
    const planInput = inputFor(dose, startDate);
    const selection: QuestSelection[] = [{ questId, step: "area", score: 0.5 }];
    const plan = composePlan(planInput, selection);
    const question = currentDaysQuestion(planInput, plan, selection, questId);
    const byDose = frequencyOf(plan, questId);
    expect(plan.doseLevel).toBe(dose);
    if (question === null) {
      const answeredAll = composePlan(planInput, setQuestCurrentDays(selection, questId, DAYS_PER_WEEK));
      expect(frequencyOf(answeredAll, questId)).toBe(byDose);
      return;
    }

    for (let days = 0; days <= DAYS_PER_WEEK; days++) {
      const answered = composePlan(planInput, setQuestCurrentDays(selection, questId, days));
      expect(frequencyOf(answered, questId)).toBe(Math.min(Math.max(byDose, days), question.max));
    }
    const top = composePlan(planInput, setQuestCurrentDays(selection, questId, question.max));
    expect(frequencyOf(top, questId)).toBe(question.max);
    expect(question.max).toBeGreaterThan(byDose);
  });
});

describe("responder uma quest só muda a frequência dela", () => {
  const planInput = plannerInputBuilder({
    signals: signalsBuilder({ equipment: ["gym"] }),
    startDate: "2026-11-13",
  });
  const selection: QuestSelection[] = [
    { questId: "meditate", step: "area", score: 0.5 },
    { questId: "journal", step: "area", score: 0.5 },
    { questId: "strength_training", step: "focus", score: 0.5 },
  ];
  const before = composePlan(planInput, selection);

  it.each([0, 3, 5, 7])("diário com %i dias: meditar e o treino mantêm a frequência", (days) => {
    const after = composePlan(planInput, setQuestCurrentDays(selection, "journal", days));

    expect(frequencyOf(after, "meditate")).toBe(frequencyOf(before, "meditate"));
    expect(frequencyOf(after, "strength_training")).toBe(frequencyOf(before, "strength_training"));
  });

  it.each([0, 3, 5, 7])("diário com %i dias: a quest que vem antes mantém os dias", (days) => {
    const after = composePlan(planInput, setQuestCurrentDays(selection, "journal", days));

    expect(after.quests[0]).toEqual(before.quests[0]);
  });
});
