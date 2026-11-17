import { describe, expect, it } from "vitest";
import { MIN_PLAN_QUESTS } from "@/engine/constants";
import {
  anchorOptions,
  canRemoveQuest,
  composePlan,
  obstaclePlan,
  type PlannerInput,
  questAlternatives,
  removeQuest,
  selectQuests,
  setQuestAnchor,
  setQuestCurrentDays,
  swapQuest,
} from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import { deriveSignals } from "@/engine/questionnaire";
import type { Plan, QuestId, QuestSelection } from "@/engine/types";
import { answersBuilder, plannerInputBuilder, signalsBuilder, weightedAreas } from "./fixtures/builders";

const VICE_INPUT: PlannerInput = plannerInputBuilder({
  signals: signalsBuilder({
    areas: weightedAreas("discipline"),
    vices: ["alcohol"],
    relapseTrigger: "late_night",
    anchors: ["wake_up", "breakfast", "dinner"],
  }),
});

const VICE_SELECTION: readonly QuestSelection[] = [
  { questId: "water", step: "base", score: null },
  { questId: "social_media", step: "base", score: null },
  { questId: "reading", step: "focus", score: 0.82 },
  { questId: "no_alcohol", step: "vice", score: 0.62 },
  { questId: "environment", step: "environment", score: 0.5 },
];

function ids(selection: readonly QuestSelection[]): QuestId[] {
  return selection.map((item) => item.questId);
}

function planned(plan: Plan, questId: QuestId) {
  const found = plan.quests.find((quest) => quest.questId === questId);
  if (!found) throw new Error(`${questId} is not in the plan`);
  return found;
}

const invalidSelection = expect.objectContaining({
  code: "INVALID_PLAN_INPUT",
  details: { field: "selection" },
});

describe("R145: trocar só por uma das alternativas do mesmo pilar", () => {
  it("trocar Ler por Planejar o dia mantém o passo focus e zera a pontuação", () => {
    expect(questAlternatives(VICE_INPUT, VICE_SELECTION, "reading")).toContain("plan_day");

    const swapped = swapQuest(VICE_INPUT, VICE_SELECTION, "reading", "plan_day");

    expect(swapped[2]).toEqual({ questId: "plan_day", step: "focus", score: null });
    expect(ids(swapped)).toEqual(["water", "social_media", "plan_day", "no_alcohol", "environment"]);
  });

  it("a quest nova entra sem a âncora escolhida para a antiga", () => {
    const withAnchor = setQuestAnchor(VICE_INPUT.signals, VICE_SELECTION, "reading", "dinner");

    const swapped = swapQuest(VICE_INPUT, withAnchor, "reading", "plan_day");

    expect(swapped[2]?.anchor).toBeUndefined();
  });

  it("trocar por quest que não é alternativa lança INVALID_PLAN_INPUT", () => {
    expect(() => swapQuest(VICE_INPUT, VICE_SELECTION, "reading", "push_ups")).toThrow(invalidSelection);
  });

  it("trocar quest que não está no plano lança INVALID_PLAN_INPUT", () => {
    expect(() => swapQuest(VICE_INPUT, VICE_SELECTION, "meditate", "journal")).toThrow(invalidSelection);
  });

  it("não muda a seleção recebida", () => {
    swapQuest(VICE_INPUT, VICE_SELECTION, "reading", "plan_day");

    expect(VICE_SELECTION[2]?.questId).toBe("reading");
  });
});

describe("R146: qualquer quest pode sair, e o plano fica com pelo menos uma", () => {
  it("remover a água vale", () => {
    expect(ids(removeQuest(VICE_SELECTION, "water"))).toEqual([
      "social_media",
      "reading",
      "no_alcohol",
      "environment",
    ]);
  });

  it("remover a última quest lança INVALID_PLAN_INPUT", () => {
    const single: QuestSelection[] = [{ questId: "water", step: "base", score: null }];

    expect(MIN_PLAN_QUESTS).toBe(1);
    expect(() => removeQuest(single, "water")).toThrow(invalidSelection);
  });

  it("canRemoveQuest é falso com 1 quest", () => {
    expect(canRemoveQuest([{ questId: "water", step: "base", score: null }], "water")).toBe(false);
    expect(canRemoveQuest(VICE_SELECTION, "water")).toBe(true);
  });

  it("canRemoveQuest é falso quando a saída do vício levaria o ambiente junto e esvaziaria o plano", () => {
    const viceAndEnvironment: QuestSelection[] = [
      { questId: "no_alcohol", step: "vice", score: 0.6 },
      { questId: "environment", step: "environment", score: 0.5 },
    ];

    expect(canRemoveQuest(viceAndEnvironment, "no_alcohol")).toBe(false);
    expect(() => removeQuest(viceAndEnvironment, "no_alcohol")).toThrow(invalidSelection);
    expect(canRemoveQuest(viceAndEnvironment, "environment")).toBe(true);
  });

  it("remover quest que não está no plano lança INVALID_PLAN_INPUT", () => {
    expect(canRemoveQuest(VICE_SELECTION, "meditate")).toBe(false);
    expect(() => removeQuest(VICE_SELECTION, "meditate")).toThrow(invalidSelection);
  });
});

describe("R147: o ambiente sai com a última quest de vício, e fica na troca", () => {
  it("remover Sem álcool, a única de vício, tira Ajustar o ambiente", () => {
    expect(ids(removeQuest(VICE_SELECTION, "no_alcohol"))).toEqual(["water", "social_media", "reading"]);
  });

  it("trocar Sem álcool mantém Ajustar o ambiente", () => {
    const [alternative] = questAlternatives(VICE_INPUT, VICE_SELECTION, "no_alcohol");
    if (!alternative) throw new Error("expected an alternative for no_alcohol");

    const swapped = swapQuest(VICE_INPUT, VICE_SELECTION, "no_alcohol", alternative);

    expect(swapped.find((item) => item.questId === alternative)?.step).toBe("vice");
    expect(ids(swapped)).toContain("environment");
    expect(ids(removeQuest(swapped, alternative))).not.toContain("environment");
  });

  it("a quest que entrou no lugar do ambiente não sai junto com o último vício", () => {
    const [alternative] = questAlternatives(VICE_INPUT, VICE_SELECTION, "environment");
    if (!alternative) throw new Error("expected an alternative for environment");
    const swapped = swapQuest(VICE_INPUT, VICE_SELECTION, "environment", alternative);

    expect(ids(removeQuest(swapped, "no_alcohol"))).toContain(alternative);
  });

  it("não muda a seleção recebida", () => {
    removeQuest(VICE_SELECTION, "no_alcohol");

    expect(ids(VICE_SELECTION)).toContain("environment");
  });
});

describe("R148: a âncora editada é uma das marcadas em S11", () => {
  it("âncora fora de S11 é recusada", () => {
    expect(() => setQuestAnchor(VICE_INPUT.signals, VICE_SELECTION, "reading", "lunch")).toThrow(
      invalidSelection,
    );
  });

  it("âncora de quest que não está no plano é recusada", () => {
    expect(() => setQuestAnchor(VICE_INPUT.signals, VICE_SELECTION, "meditate", "dinner")).toThrow(
      invalidSelection,
    );
  });

  it("anchorOptions segue a ordem do dia", () => {
    const signals = signalsBuilder({ anchors: ["bedtime", "wake_up", "lunch"] });

    expect(anchorOptions(signals)).toEqual(["wake_up", "lunch", "bedtime"]);
  });

  it("a âncora escolhida vai para o plano e pode passar de 2 na mesma âncora", () => {
    let selection: readonly QuestSelection[] = VICE_SELECTION;
    for (const questId of ["water", "social_media", "reading"] as const) {
      selection = setQuestAnchor(VICE_INPUT.signals, selection, questId, "dinner");
    }

    const plan = composePlan(VICE_INPUT, selection);

    expect(["water", "social_media", "reading"].map((id) => planned(plan, id as QuestId).anchor)).toEqual([
      "dinner",
      "dinner",
      "dinner",
    ]);
  });
});

describe('BCF-R9: a resposta de "você já faz isso?" sai na troca e fica na mudança de âncora', () => {
  const input = plannerInputBuilder({ signals: signalsBuilder({ anchors: ["wake_up", "dinner"] }) });
  const selection: readonly QuestSelection[] = [
    { questId: "meditate", step: "focus", score: 0.5 },
    { questId: "water", step: "base", score: null },
  ];

  it("a troca leva a quest nova sem resposta", () => {
    const answered = setQuestCurrentDays(selection, "meditate", 5);
    const [alternative] = questAlternatives(input, answered, "meditate");
    if (!alternative) throw new Error("expected an alternative for meditate");

    const swapped = swapQuest(input, answered, "meditate", alternative);

    expect(swapped[0]?.currentDays).toBeUndefined();
  });

  it("mudar a âncora mantém a resposta", () => {
    const answered = setQuestCurrentDays(selection, "meditate", 5);

    const moved = setQuestAnchor(input.signals, answered, "meditate", "dinner");

    expect(moved[0]).toMatchObject({ anchor: "dinner", currentDays: 5 });
    expect(planned(composePlan(input, moved), "meditate").frequency).toBe(5);
  });
});

describe("R149: remover recalcula os dias das quests não diárias seguintes", () => {
  it("remover uma quest de 3× desloca os dias da seguinte", () => {
    const input = plannerInputBuilder();
    const selection: QuestSelection[] = [
      { questId: "meditate", step: "focus", score: 0.5 },
      { questId: "morning_sunlight", step: "area", score: 0.4 },
    ];
    const before = composePlan(input, selection);

    const after = composePlan(input, removeQuest(selection, "meditate"));

    expect(planned(before, "morning_sunlight").days).not.toEqual(planned(before, "meditate").days);
    expect(planned(after, "morning_sunlight").days).toEqual(planned(before, "meditate").days);
  });
});

describe("R150: composePlan recusa seleção vazia", () => {
  it("recusa seleção vazia", () => {
    expect(() => composePlan(plannerInputBuilder(), [])).toThrow(invalidSelection);
  });
});

describe("revisão de ponta a ponta", () => {
  it("respostas → perfil → seleção → troca e remoção → plano válido", () => {
    const signals = deriveSignals(answersBuilder());
    const profile = buildProfile({ signals, baseline: null, healthSource: null });
    const input = plannerInputBuilder({ signals, profile });
    const suggested = selectQuests(input);
    const swappedOut = suggested.find((item) => item.step === "focus")?.questId;
    if (!swappedOut) throw new Error("expected a focus quest in the suggestion");
    const [alternative] = questAlternatives(input, suggested, swappedOut);
    if (!alternative) throw new Error(`expected an alternative for ${swappedOut}`);

    const edited = removeQuest(swapQuest(input, suggested, swappedOut, alternative), "social_media");
    const plan = composePlan(input, edited);

    expect(plan.quests.map((quest) => quest.questId)).toEqual(["water", alternative]);
    expect(planned(plan, alternative).step).toBe("focus");
    expect(planned(plan, alternative).score).toBeNull();
  });

  it("com Álcool, Tarde da noite e dose 4, Sem álcool entra no plano, responde ao gatilho e sai com o ambiente", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["discipline"],
        B2: "days_4_plus",
        D1: ["alcohol"],
        D2: "late_night",
        S2: "wake_earlier",
        S3: "between_7_8",
        S6: "high_performance",
        S8: "max",
        S9: "min_60_plus",
        S11: ["wake_up", "dinner"],
      }),
    );
    const profile = buildProfile({ signals, baseline: null, healthSource: null });
    const input = plannerInputBuilder({ signals, profile });
    const suggested = selectQuests(input);

    expect(composePlan(input, suggested).doseLevel).toBe(4);
    expect(ids(suggested)).toEqual(expect.arrayContaining(["no_alcohol", "environment"]));
    expect(obstaclePlan("no_alcohol", signals)).toEqual({ cue: "late_night", substitute: "read_10_min" });
    expect(obstaclePlan("water", signals)).toEqual({ cue: "late_night", substitute: null });

    const withoutVice = ids(removeQuest(suggested, "no_alcohol"));
    expect(withoutVice).not.toContain("no_alcohol");
    expect(withoutVice).not.toContain("environment");
    expect(withoutVice).toHaveLength(suggested.length - 2);
  });

  it("com 30 minutos por dia o corte roda, tira Bloco de foco e Ajustar o ambiente, e Sem álcool fica", () => {
    const answers = {
      A2: ["discipline"],
      B2: "days_4_plus",
      D1: ["alcohol"],
      D2: "late_night",
      S2: "wake_earlier",
      S3: "between_7_8",
      S6: "high_performance",
      S8: "max",
      S11: ["wake_up", "dinner"],
    } as const;
    const uncut = deriveSignals(answersBuilder({ ...answers, S9: "min_60_plus" }));
    const tight = deriveSignals(answersBuilder({ ...answers, S9: "min_30" }));
    const profile = buildProfile({ signals: tight, baseline: null, healthSource: null });
    const tightInput = plannerInputBuilder({ signals: tight, profile });

    expect(ids(selectQuests(plannerInputBuilder({ signals: uncut, profile })))).toEqual([
      "water",
      "social_media",
      "wake_on_time",
      "reading",
      "focus_block",
      "no_alcohol",
      "environment",
    ]);

    const suggested = selectQuests(tightInput);

    expect(composePlan(tightInput, suggested).doseLevel).toBe(4);
    expect(ids(suggested)).toEqual(["water", "social_media", "wake_on_time", "reading", "no_alcohol"]);
    expect(suggested.find((item) => item.questId === "no_alcohol")?.step).toBe("vice");
  });
});
