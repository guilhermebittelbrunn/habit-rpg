import { describe, expect, it } from "vitest";
import { QUEST_CATALOG } from "@/engine/catalog";
import {
  BASE_QUESTS,
  DAYS_PER_WEEK,
  DEFAULT_CURRENT_DAYS,
  DOSE_FREQUENCY_DELTA,
  MIN_WEEKLY_FREQUENCY,
  TRAINING_QUESTS,
} from "@/engine/constants";
import {
  asksCurrentDays,
  availableDays,
  composePlan,
  currentDaysQuestion,
  currentTrainingDays,
  type PlannerInput,
  selectQuests,
  setQuestCurrentDays,
  spreadDays,
  suggestedCurrentDays,
} from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import type { Plan, PlanStep, Quest, QuestId, QuestionnaireSignals, QuestSelection } from "@/engine/types";
import { baselineBuilder, plannerInputBuilder, signalsBuilder, weightedAreas } from "./fixtures/builders";

function quest(id: QuestId): Quest {
  const found = QUEST_CATALOG.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`unknown quest ${id}`);
  return found;
}

function input(signals: Partial<QuestionnaireSignals> = {}, rest: Partial<PlannerInput> = {}): PlannerInput {
  return plannerInputBuilder({ signals: signalsBuilder(signals), ...rest });
}

function select(questId: QuestId, currentDays?: number, step: PlanStep = "area"): QuestSelection {
  return currentDays === undefined
    ? { questId, step, score: 0.5 }
    : { questId, step, score: 0.5, currentDays };
}

function planned(plan: Plan, questId: QuestId) {
  const found = plan.quests.find((item) => item.questId === questId);
  if (!found) throw new Error(`${questId} is not in the plan`);
  return found;
}

function frequencyOf(
  planInput: PlannerInput,
  selection: readonly QuestSelection[],
  questId: QuestId,
): number {
  return planned(composePlan(planInput, selection), questId).frequency;
}

function question(planInput: PlannerInput, selection: readonly QuestSelection[], questId: QuestId) {
  return currentDaysQuestion(planInput, composePlan(planInput, selection), selection, questId);
}

/** Dose 4: S8 max, S6 high performance and confidence 10. */
const DOSE_4: Partial<QuestionnaireSignals> = {
  challenge: "max",
  discipline: "high_performance",
  confidence: 10,
};

const invalidSelection = expect.objectContaining({
  code: "INVALID_PLAN_INPUT",
  details: { field: "selection" },
});

const ASKING_QUESTS: readonly QuestId[] = [
  "morning_sunlight",
  "push_ups",
  "sit_ups",
  "strength_training",
  "walk_run",
  "cycling",
  "stretching",
  "balanced_meal",
  "meditate",
  "journal",
  "reach_out",
  "gaming_limit",
  "prepare_tomorrow",
  "study",
  "post_meal_walk",
  "kindness",
  "treadmill",
];

describe("BCF-R1: a pergunta aparece nas quests de frequência variável, menos as de abstinência", () => {
  it("pergunta nas quests de frequência variável: flexões, meditar, limite de jogos", () => {
    expect(asksCurrentDays(quest("push_ups"))).toBe(true);
    expect(asksCurrentDays(quest("meditate"))).toBe(true);
    expect(asksCurrentDays(quest("gaming_limit"))).toBe(true);
  });

  it("não pergunta na base, no sono, em leitura nem nas quests de abstinência", () => {
    for (const id of [
      "water",
      "social_media",
      "wake_on_time",
      "in_bed_on_time",
      "reading",
      "no_porn",
      "no_alcohol",
      "no_smoking",
    ] as const) {
      expect(asksCurrentDays(quest(id)), id).toBe(false);
    }
  });

  it("as 17 quests do catálogo que perguntam", () => {
    expect(QUEST_CATALOG.filter(asksCurrentDays).map((item) => item.id)).toEqual(ASKING_QUESTS);
  });

  it("currentDaysQuestion devolve null numa quest que não pergunta", () => {
    const selection = [select("reading"), select("no_alcohol", undefined, "vice")];

    expect(question(input(), selection, "reading")).toBeNull();
    expect(question(input(), selection, "no_alcohol")).toBeNull();
  });
});

describe("BCF-R2: a pergunta some quando a regra da dose já leva a quest ao teto", () => {
  it("flexões no nível 4 começam no alvo e não perguntam", () => {
    const planInput = input(DOSE_4);
    const selection = [select("push_ups")];
    const plan = composePlan(planInput, selection);

    expect(plan.doseLevel).toBe(4);
    expect(planned(plan, "push_ups").frequency).toBe(quest("push_ups").frequency.target);
    expect(currentDaysQuestion(planInput, plan, selection, "push_ups")).toBeNull();
  });

  it("no nível 4, meditar ainda pergunta: a dose leva a 5× e o alvo é 6×", () => {
    expect(question(input(DOSE_4), [select("meditate")], "meditate")).toEqual({ value: 0, max: 6 });
  });
});

describe("BCF-R3: a sugestão é a dos dias de treino nas quests de treino e zero nas outras", () => {
  it("a constante provisória é zero", () => {
    expect(DEFAULT_CURRENT_DAYS).toBe(0);
  });

  it("a sugestão de flexões com 4 dias ou mais em B2 é 4", () => {
    const planInput = input({ trainingDays: "days_4_plus" });

    expect(suggestedCurrentDays(quest("push_ups"), currentTrainingDays(planInput))).toBe(4);
    expect(question(planInput, [select("push_ups")], "push_ups")).toEqual({ value: 4, max: 4 });
  });

  it("a sugestão de meditar é zero", () => {
    const planInput = input({ trainingDays: "days_4_plus" });

    expect(suggestedCurrentDays(quest("meditate"), 4)).toBe(DEFAULT_CURRENT_DAYS);
    expect(question(planInput, [select("meditate")], "meditate")).toEqual({ value: 0, max: 6 });
  });

  it("com o provider simulado a sugestão do treino vem de B2", () => {
    const simulated = input(
      { trainingDays: "days_1" },
      { baseline: baselineBuilder({ workoutsPerWeek: 5 }), healthSource: "simulated" },
    );

    expect(question(simulated, [select("push_ups")], "push_ups")).toEqual({ value: 1, max: 4 });
  });

  it.each([
    ["days_0", 0, 2],
    ["days_2_3", 2, 2],
    ["days_4_plus", 4, 4],
  ] as const)(
    "MT-R20: esteira com B2 %s sugere %i dias e começa em %i×",
    (trainingDays, suggested, week1) => {
      const planInput = input({ trainingDays, equipment: ["treadmill"], modalities: ["treadmill"] });
      const selection = [select("treadmill")];

      expect(TRAINING_QUESTS).toContain("treadmill");
      expect(suggestedCurrentDays(quest("treadmill"), currentTrainingDays(planInput))).toBe(suggested);
      expect(frequencyOf(planInput, selection, "treadmill")).toBe(week1);
    },
  );

  it("sem B2 e com o provider simulado a sugestão do treino é zero", () => {
    const simulated = input(
      { trainingDays: null },
      { baseline: baselineBuilder({ workoutsPerWeek: 5 }), healthSource: "simulated" },
    );

    expect(question(simulated, [select("push_ups")], "push_ups")).toEqual({ value: 0, max: 4 });
  });
});

/** The week-1 frequency as the planner computed it before the per-quest answer existed. */
function frequencyBeforeAnswers(planInput: PlannerInput, plan: Plan, questId: QuestId): number {
  const item = quest(questId);
  const available = availableDays(item, plan.startDate, planInput.signals.availableWeekdays).length;
  if (BASE_QUESTS.includes(questId)) return DAYS_PER_WEEK;
  if (item.substitute) return item.frequency.start;
  const byDose = item.frequency.start + DOSE_FREQUENCY_DELTA[plan.doseLevel];
  const adjusted = TRAINING_QUESTS.includes(questId)
    ? Math.max(byDose, currentTrainingDays(planInput))
    : byDose;
  return Math.max(MIN_WEEKLY_FREQUENCY, Math.min(Math.min(item.frequency.target, available), adjusted));
}

/** Planner inputs across doses, areas and B2 answers, each built from the questionnaire signals. */
const REFERENCE_SIGNALS: readonly Partial<QuestionnaireSignals>[] = [
  {},
  {
    areas: weightedAreas("health", "mental"),
    healthGoals: ["gain_strength"],
    trainingDays: "days_1",
    equipment: ["gym"],
  },
  {
    areas: weightedAreas("health", "discipline"),
    healthGoals: ["conditioning"],
    trainingDays: "days_4_plus",
    challenge: "max",
    discipline: "high_performance",
    confidence: 10,
    dailyMinutes: 90,
  },
  {
    areas: weightedAreas("discipline", "relationships"),
    vices: ["alcohol", "gaming"],
    relapseTrigger: "late_night",
    challenge: "light",
    discipline: "stuck_on_basics",
    confidence: 2,
  },
];

function referenceInput(signals: Partial<QuestionnaireSignals>): PlannerInput {
  const full = signalsBuilder(signals);
  return plannerInputBuilder({
    signals: full,
    profile: buildProfile({ signals: full, baseline: null, healthSource: null }),
  });
}

describe("BCF-R4: sem resposta, o plano é o de antes", () => {
  it.each(REFERENCE_SIGNALS.map((signals, index) => [index, signals] as const))(
    "sem resposta, a seleção sugerida monta o mesmo plano de antes (entrada %i)",
    (_index, signals) => {
      const planInput = referenceInput(signals);
      const selection = selectQuests(planInput);
      const plan = composePlan(planInput, selection);

      expect(selection.every((item) => item.currentDays === undefined)).toBe(true);
      for (const item of plan.quests) {
        expect(item.frequency, item.questId).toBe(frequencyBeforeAnswers(planInput, plan, item.questId));
      }
    },
  );

  it("responder a própria sugestão em todas as quests dá o mesmo plano que não responder", () => {
    const planInput = referenceInput(REFERENCE_SIGNALS[1] ?? {});
    const suggested = selectQuests(planInput);
    const plan = composePlan(planInput, suggested);
    const answered = suggested.map((item) => {
      const asked = currentDaysQuestion(planInput, plan, suggested, item.questId);
      return asked ? { ...item, currentDays: asked.value } : item;
    });

    expect(composePlan(planInput, answered)).toEqual(plan);
  });
});

describe("BCF-R5: com resposta, a semana 1 é a maior entre a dose e a resposta, até o teto", () => {
  it("meditar com 5 dias começa em 5×", () => {
    expect(frequencyOf(input(), [select("meditate", 5)], "meditate")).toBe(5);
  });

  it("meditar com 7 dias para no alvo de 6×", () => {
    expect(frequencyOf(input(), [select("meditate", 7)], "meditate")).toBe(6);
  });

  it("meditar com 0 dias fica em 3×, a regra da dose", () => {
    expect(frequencyOf(input(), [select("meditate", 0)], "meditate")).toBe(3);
  });

  it("flexões com 1 dia e 4 dias em B2 voltam a 2×, a regra da dose", () => {
    expect(frequencyOf(input({ trainingDays: "days_4_plus" }), [select("push_ups", 1)], "push_ups")).toBe(2);
  });

  it("o treino de força segue B2 quando só as flexões foram respondidas", () => {
    const planInput = input({ trainingDays: "days_4_plus", equipment: ["gym"] });
    const plan = composePlan(planInput, [select("push_ups", 1), select("strength_training")]);

    expect(planned(plan, "push_ups").frequency).toBe(2);
    expect(planned(plan, "strength_training").frequency).toBe(4);
  });

  it("a resposta vale também com o provider simulado", () => {
    const simulated = input(
      { trainingDays: "days_1" },
      { baseline: baselineBuilder({ workoutsPerWeek: 5 }), healthSource: "simulated" },
    );

    expect(frequencyOf(simulated, [select("push_ups", 4)], "push_ups")).toBe(4);
  });

  it("a resposta muda a pergunta: o valor passa a ser o respondido", () => {
    expect(question(input(), [select("meditate", 5)], "meditate")).toEqual({ value: 5, max: 6 });
  });
});

describe("BCF-R6: os dias da semana 1 saem da frequência nova pela distribuição de sempre", () => {
  it("meditar com 5 dias ocupa 5 dias espaçados da semana 1", () => {
    const planInput = input();
    const plan = composePlan(planInput, [select("meditate", 5)]);
    const available = availableDays(quest("meditate"), plan.startDate, planInput.signals.availableWeekdays);

    expect(planned(plan, "meditate").days).toHaveLength(5);
    expect(planned(plan, "meditate").days).toEqual(spreadDays(available, 5, 0));
  });

  it("uma quest respondida em 7× ocupa a semana inteira", () => {
    const plan = composePlan(input(), [select("morning_sunlight", 7)]);

    expect(planned(plan, "morning_sunlight").days).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe("BCF-R7: as opções vão de 0 ao teto da quest", () => {
  it("o teto da corrida é 3 e a sugestão de 4 dias aparece como 3", () => {
    expect(question(input({ trainingDays: "days_4_plus" }), [select("walk_run")], "walk_run")).toEqual({
      value: 3,
      max: 3,
    });
  });

  it("o teto de uma quest de alvo 7 é 7", () => {
    expect(question(input(), [select("morning_sunlight")], "morning_sunlight")).toEqual({ value: 0, max: 7 });
  });
});

describe("BCF-R8: a resposta é um inteiro de 0 a 7 numa quest da seleção que pergunta", () => {
  const selection: readonly QuestSelection[] = [
    select("meditate"),
    select("no_alcohol", undefined, "vice"),
    select("water", undefined, "base"),
  ];

  it.each([-1, 2.5, 8, Number.NaN])("recusa resposta %s no composePlan", (days) => {
    expect(() => composePlan(input(), [select("meditate", days)])).toThrow(invalidSelection);
  });

  it.each([-1, 2.5, 8, Number.NaN])("recusa resposta %s no setQuestCurrentDays", (days) => {
    expect(() => setQuestCurrentDays(selection, "meditate", days)).toThrow(invalidSelection);
  });

  it("recusa resposta em quest de abstinência ou da base, nos dois caminhos", () => {
    expect(() => setQuestCurrentDays(selection, "no_alcohol", 2)).toThrow(invalidSelection);
    expect(() => setQuestCurrentDays(selection, "water", 2)).toThrow(invalidSelection);
    expect(() => composePlan(input(), [select("no_alcohol", 2, "vice")])).toThrow(invalidSelection);
  });

  it("recusa resposta em quest fora da seleção", () => {
    expect(() => setQuestCurrentDays(selection, "journal", 2)).toThrow(invalidSelection);
  });

  it("aceita 0 e 7 e só muda a quest respondida, sem mexer na seleção recebida", () => {
    const answered = setQuestCurrentDays(selection, "meditate", 7);

    expect(answered[0]).toEqual({ ...selection[0], currentDays: 7 });
    expect(answered.slice(1)).toEqual(selection.slice(1));
    expect(setQuestCurrentDays(selection, "meditate", 0)[0]?.currentDays).toBe(0);
    expect(selection[0]?.currentDays).toBeUndefined();
  });
});

describe("caso de referência: Saúde e Mente, B2 1 dia, academia", () => {
  it("treino de força sugere 1 dia e fica em 2×; meditar sugere zero e fica em 3×", () => {
    const signals = signalsBuilder({
      areas: weightedAreas("health", "mental"),
      healthGoals: ["gain_strength"],
      trainingDays: "days_1",
      equipment: ["gym"],
      discipline: "need_structure",
      confidence: 7,
      challenge: "gradual",
    });
    const planInput = plannerInputBuilder({
      signals,
      profile: buildProfile({ signals, baseline: null, healthSource: null }),
      baseline: baselineBuilder({ workoutsPerWeek: 3 }),
      healthSource: "simulated",
    });
    const selection = [select("strength_training"), select("meditate")];
    const plan = composePlan(planInput, selection);

    expect(plan.doseLevel).toBe(2);
    expect(currentDaysQuestion(planInput, plan, selection, "strength_training")).toEqual({
      value: 1,
      max: 4,
    });
    expect(planned(plan, "strength_training").frequency).toBe(2);
    expect(currentDaysQuestion(planInput, plan, selection, "meditate")).toEqual({ value: 0, max: 6 });
    expect(planned(plan, "meditate").frequency).toBe(3);
  });
});

describe("a pergunta 'você já faz isso?' com os dias da S12", () => {
  it("WA-R6: com seg, qua e sex, a pergunta 'você já faz isso?' vai até 2 e a resposta 3 fica em 2", () => {
    const planInput = input({ availableWeekdays: [1, 3, 5] });

    expect(question(planInput, [select("sit_ups")], "sit_ups")).toEqual({ value: 0, max: 2 });
    expect(question(planInput, [select("sit_ups", 3)], "sit_ups")).toEqual({ value: 2, max: 2 });
    expect(frequencyOf(planInput, [select("sit_ups", 3)], "sit_ups")).toBe(2);
  });

  it("WA-R6: com seg, qua e sex, flexões no nível 2 já começam no teto e a pergunta não aparece", () => {
    expect(question(input({ availableWeekdays: [1, 3, 5] }), [select("push_ups")], "push_ups")).toBeNull();
  });
});
