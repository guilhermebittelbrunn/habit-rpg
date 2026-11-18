import { describe, expect, it } from "vitest";
import { addDays, weekdayOf } from "@/engine/calendar";
import { availableQuests, QUEST_CATALOG } from "@/engine/catalog";
import { EngineError } from "@/engine/errors";
import {
  availableDays,
  buildPlan,
  composePlan,
  computeDoseLevel,
  confidenceToDoseScale,
  currentTrainingDays,
  followsAvailableWeekdays,
  type PlannerInput,
  planGoal,
  preferredQuests,
  questAlternatives,
  questMinutes,
  scoreQuest,
  selectQuests,
  spreadDays,
  startDayLimit,
  weekFrequency,
  weekOneDays,
} from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import { deriveSignals } from "@/engine/questionnaire";
import type {
  Answers,
  Attribute,
  DoseLevel,
  Plan,
  PlannedQuest,
  PlanStep,
  Quest,
  QuestId,
  QuestionnaireSignals,
  QuestSelection,
} from "@/engine/types";
import {
  answersBuilder,
  baselineBuilder,
  plannerInputBuilder,
  profileBuilder,
  signalsBuilder,
  weightedAreas,
} from "./fixtures/builders";

function quest(id: QuestId): Quest {
  const found = QUEST_CATALOG.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`unknown quest ${id}`);
  return found;
}

/** Dose 4 (limit of 7 quests) and a budget no plan reaches: only the selection steps decide. */
const NO_LIMITS: Partial<QuestionnaireSignals> = {
  challenge: "max",
  discipline: "high_performance",
  confidence: 10,
  dailyMinutes: 1000,
};

function input(signals: Partial<QuestionnaireSignals> = {}, rest: Partial<PlannerInput> = {}): PlannerInput {
  return plannerInputBuilder({ signals: signalsBuilder(signals), ...rest });
}

function ids(selection: readonly { questId: QuestId }[]): QuestId[] {
  return selection.map((item) => item.questId);
}

function idsAt(selection: readonly { questId: QuestId; step: PlanStep }[], step: PlanStep): QuestId[] {
  return ids(selection.filter((item) => item.step === step));
}

function planned(plan: Plan, id: QuestId): PlannedQuest {
  const found = plan.quests.find((item) => item.questId === id);
  if (!found) throw new Error(`quest ${id} not in plan`);
  return found;
}

function select(id: QuestId, step: PlanStep = "focus", extra: Partial<QuestSelection> = {}): QuestSelection {
  return { questId: id, step, score: null, ...extra };
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

describe("nível de dose", () => {
  it("converte confiança 1, 7 e 10 em 1, 3 e 4 na escala de dose", () => {
    expect(confidenceToDoseScale(1)).toBe(1);
    expect(confidenceToDoseScale(7)).toBe(3);
    expect(confidenceToDoseScale(10)).toBe(4);
  });

  it("Gradual, Preciso de estrutura e confiança 7 dão nível 2", () => {
    expect(computeDoseLevel(signalsBuilder(), "challenger")).toBe(2);
  });

  it("o nível nunca passa de 4", () => {
    const signals = signalsBuilder({ challenge: "max", discipline: "disciplined", confidence: 10 });
    expect(computeDoseLevel(signals, "disciplined")).toBe(4);
  });

  it("o nível nunca fica abaixo de 1", () => {
    const signals = signalsBuilder({ challenge: "light", discipline: "stuck_on_basics", confidence: 1 });
    expect(computeDoseLevel(signals, "starter")).toBe(1);
  });

  it.each([
    ["rebuilder", 1],
    ["starter", 1],
    ["disciplined", 3],
    ["optimizer", 3],
  ] as const)("o tipo %s ajusta o nível 2 para %i", (resetType, level) => {
    expect(computeDoseLevel(signalsBuilder(), resetType)).toBe(level);
  });

  it.each(["fighter", "striver", "seeker", "challenger"] as const)(
    "o tipo %s não ajusta o nível",
    (resetType) => {
      expect(computeDoseLevel(signalsBuilder(), resetType)).toBe(2);
    },
  );

  it("arredonda a média antes de somar o ajuste do tipo", () => {
    const signals = signalsBuilder({ challenge: "hard", discipline: "need_structure", confidence: 7 });

    expect(computeDoseLevel(signals, "challenger")).toBe(3);
    expect(computeDoseLevel(signals, "rebuilder")).toBe(2);
  });
});

describe("tabela do nível de dose", () => {
  const crowded = {
    ...NO_LIMITS,
    areas: weightedAreas("career", "health", "relationships"),
    vices: ["porn", "alcohol"],
  } as const;

  it("o nível 1 corta o plano para 4 quests", () => {
    const signals = { ...crowded, challenge: "light", discipline: "stuck_on_basics", confidence: 1 } as const;
    expect(selectQuests(input(signals))).toHaveLength(4);
  });

  it("o nível 4 corta o plano para 7 quests", () => {
    expect(selectQuests(input(crowded))).toHaveLength(7);
  });

  it("os níveis 1 e 2 começam as flexões no início da faixa", () => {
    expect(planGoal(quest("push_ups"), 1, input())).toMatchObject({ start: 10, target: 30 });
    expect(planGoal(quest("push_ups"), 2, input())).toMatchObject({ start: 10, target: 30 });
  });

  it("o nível 3 começa as flexões em 14", () => {
    expect(planGoal(quest("push_ups"), 3, input())).toMatchObject({ start: 14, target: 30 });
  });

  it("o nível 4 começa a caminhada em 2,4 km", () => {
    expect(planGoal(quest("walk_run"), 4, input())).toMatchObject({ unit: "km", start: 2.4, target: 5 });
  });

  it("o nível 4 começa o limite de games em 99 minutos", () => {
    expect(planGoal(quest("gaming_limit"), 4, input())).toMatchObject({ start: 99, target: 60 });
  });

  it("arredonda a meta para o lado do início", () => {
    expect(planGoal(quest("meditate"), 3, input())).toMatchObject({ start: 13 });
    expect(planGoal(quest("strength_training"), 4, input())).toMatchObject({ start: 37 });
  });

  it("o nível 1 tira um dia das flexões", () => {
    expect(weekFrequency(quest("push_ups"), 1, 7, 0)).toBe(1);
  });

  it("o nível 3 põe um dia a mais nas flexões", () => {
    expect(weekFrequency(quest("push_ups"), 3, 7, 0)).toBe(3);
  });

  it("o nível 4 não leva a leitura acima de 5×", () => {
    expect(weekFrequency(quest("reading"), 4, 7, 0)).toBe(5);
  });

  it("a frequência nunca fica abaixo de 1×", () => {
    expect(weekFrequency(quest("sit_ups"), 1, 7, 0)).toBe(1);
  });

  it("a frequência nunca passa dos dias disponíveis", () => {
    expect(weekFrequency(quest("focus_block"), 4, 4, 0)).toBe(4);
  });

  it("a base universal fica 7× e na meta do catálogo no nível 4", () => {
    expect(weekFrequency(quest("water"), 4, 7, 0)).toBe(7);
    expect(weekFrequency(quest("social_media"), 1, 7, 0)).toBe(7);
    expect(planGoal(quest("water"), 4, input())).toMatchObject({ start: 2, target: 2.5 });
    expect(planGoal(quest("social_media"), 4, input())).toMatchObject({ start: 240, target: 120 });
  });

  it.each([1, 2, 3, 4] as const)(
    "abstinência começa em 3× por semana em qualquer nível (mantido do original), nível %i",
    (dose: DoseLevel) => {
      for (const id of ["no_porn", "no_alcohol", "no_smoking"] as const) {
        expect(weekFrequency(quest(id), dose, 7, 0)).toBe(3);
      }
    },
  );

  it("o nível 4 não adianta o horário de acordar da semana 1", () => {
    const sleepInput = input(
      { sleepHelp: "wake_earlier", wakeTarget: "between_7_8" },
      { medianWakeTime: "09:30", healthSource: "appleHealth" },
    );

    expect(planGoal(quest("wake_on_time"), 4, sleepInput)).toEqual({
      kind: "wake_time",
      start: 570,
      target: 480,
    });
  });

  it("o Diário começa em 3 linhas no nível 4", () => {
    expect(planGoal(quest("journal"), 4, input())).toEqual({
      kind: "amount",
      unit: "lines",
      start: 3,
      target: 1,
      targetUnit: "pages",
    });
  });

  it("meta sem faixa, como 3 gratidões, fica no início do catálogo no nível 4", () => {
    expect(planGoal(quest("gratitude"), 4, input())).toMatchObject({ start: 3, target: 3 });
  });
});

describe("seleção (passos 1 a 6)", () => {
  it.each([
    ["perfil padrão", {}],
    ["nível 1 com 15 minutos", { challenge: "light", confidence: 1, dailyMinutes: 15 }],
    ["vícios e sono", { vices: ["porn", "alcohol"], sleepHelp: "sleep_more", wakeTarget: "between_6_7" }],
  ] as const)("todo plano tem água e limite de redes (mantido do original): %s", (_, signals) => {
    const plan = buildPlan(input(signals));

    expect(ids(plan.quests).slice(0, 2)).toEqual(["water", "social_media"]);
    expect(planned(plan, "water").frequency).toBe(7);
    expect(planned(plan, "social_media").frequency).toBe(7);
  });

  it("S2 Acordar mais cedo põe só o acordar", () => {
    const selection = selectQuests(
      input({ ...NO_LIMITS, sleepHelp: "wake_earlier", wakeTarget: "between_6_7" }),
    );
    expect(idsAt(selection, "sleep")).toEqual(["wake_on_time"]);
  });

  it("S2 Dormir mais horas põe acordar e dormir", () => {
    const selection = selectQuests(
      input({ ...NO_LIMITS, sleepHelp: "sleep_more", wakeTarget: "between_6_7" }),
    );
    expect(idsAt(selection, "sleep")).toEqual(["wake_on_time", "in_bed_on_time"]);
  });

  it("S2 Não deixa o sono fora", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, sleepHelp: "no" }));
    expect(ids(selection)).not.toContain("wake_on_time");
    expect(ids(selection)).not.toContain("in_bed_on_time");
  });

  describe("horário de acordar", () => {
    const wakeInput = (wakeTarget: QuestionnaireSignals["wakeTarget"], medianWakeTime: string | null) =>
      input({ sleepHelp: "wake_earlier", wakeTarget }, { medianWakeTime, healthSource: "appleHealth" });

    it("com mediana 09:30 e alvo 7–8 h o acordar vai de 09:30 a 08:00", () => {
      expect(planGoal(quest("wake_on_time"), 2, wakeInput("between_7_8", "09:30"))).toEqual({
        kind: "wake_time",
        start: 570,
        target: 480,
      });
    });

    it("sem dados de sono o acordar começa e termina às 08:00 para 7–8 h", () => {
      expect(planGoal(quest("wake_on_time"), 2, wakeInput("between_7_8", null))).toEqual({
        kind: "wake_time",
        start: 480,
        target: 480,
      });
    });

    it("quem acorda às 06:15 com alvo 6–7 h mantém 06:15", () => {
      expect(planGoal(quest("wake_on_time"), 2, wakeInput("between_6_7", "06:15"))).toEqual({
        kind: "wake_time",
        start: 375,
        target: 375,
      });
    });

    it("8 h ou mais não puxa quem acorda às 09:30", () => {
      expect(planGoal(quest("wake_on_time"), 2, wakeInput("after_8", "09:30"))).toEqual({
        kind: "wake_time",
        start: 570,
        target: 570,
      });
    });

    it("sem dados de sono, 8 h ou mais começa e termina às 08:00", () => {
      expect(planGoal(quest("wake_on_time"), 2, wakeInput("after_8", null))).toEqual({
        kind: "wake_time",
        start: 480,
        target: 480,
      });
    });

    it("com acordar às 07:00 o dormir fica às 23:00", () => {
      expect(planGoal(quest("in_bed_on_time"), 2, wakeInput("between_6_7", null))).toEqual({
        kind: "bedtime",
        start: 1380,
        target: 1380,
      });
    });

    it("o dormir acompanha o início e o alvo do acordar", () => {
      expect(planGoal(quest("in_bed_on_time"), 2, wakeInput("between_7_8", "09:30"))).toEqual({
        kind: "bedtime",
        start: 90,
        target: 0,
      });
    });
  });

  describe("pontuação", () => {
    const base = { areaPillars: new Set<never>(), covered: new Set<never>(), modalities: [] };

    it("quest do foco com pilar 40 e atributo novo vale 0,88", () => {
      const profile = profileBuilder({ pillars: { ...profileBuilder().pillars, drive: 40 } });
      expect(scoreQuest(quest("reading"), { ...base, profile })).toBeCloseTo(0.88, 10);
    });

    it("quest fora do foco e das áreas perde os 0,5", () => {
      expect(scoreQuest(quest("stretching"), { ...base, profile: profileBuilder() })).toBeCloseTo(0.32, 10);
    });

    it("quest do pilar de uma área de A2 ganha os 0,5", () => {
      const context = { ...base, profile: profileBuilder(), areaPillars: new Set(["body"] as const) };
      expect(scoreQuest(quest("stretching"), context)).toBeCloseTo(0.82, 10);
    });

    it("quest com os dois atributos já cobertos perde os 0,2", () => {
      const context = { ...base, profile: profileBuilder(), covered: new Set(["WIS", "FOC"] as const) };
      expect(scoreQuest(quest("reading"), context)).toBeCloseTo(0.62, 10);
    });
  });

  it("foco em Drive escolhe Leitura e depois Bloco de foco", () => {
    expect(idsAt(selectQuests(input(NO_LIMITS)), "focus")).toEqual(["reading", "focus_block"]);
  });

  it("foco em Fuel com uma candidata só põe uma quest", () => {
    const selection = selectQuests(input(NO_LIMITS, { profile: profileBuilder({ focus: "fuel" }) }));
    expect(idsAt(selection, "focus")).toEqual(["balanced_meal"]);
  });

  it("Saúde e Relacionamentos depois de Carreira põem uma quest de Body e uma de Connection, nessa ordem", () => {
    const signals = { ...NO_LIMITS, areas: weightedAreas("career", "health", "relationships") };
    const areaQuests = idsAt(selectQuests(input(signals)), "area");

    expect(areaQuests.map((id) => quest(id).pillar)).toEqual(["body", "connection"]);
    expect(areaQuests).toEqual(["push_ups", "reach_out"]);
  });

  it("a área do foco não ganha quest extra", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, areas: weightedAreas("career", "study") }));
    expect(idsAt(selection, "area")).toEqual([]);
    expect(idsAt(selection, "focus")).toHaveLength(2);
  });

  it("três vícios geram só 2 quests, na ordem de V1", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, vices: ["alcohol", "porn", "smoking"] }));
    expect(idsAt(selection, "vice")).toEqual(["no_alcohol", "no_porn"]);
  });

  it("junk food vira refeição e procrastinação vira bloco de foco", () => {
    const selection = selectQuests(
      input(
        { ...NO_LIMITS, vices: ["junk_food", "procrastination"] },
        { profile: profileBuilder({ focus: "body" }) },
      ),
    );
    expect(idsAt(selection, "vice")).toEqual(["balanced_meal", "focus_block"]);
  });

  it("redes sociais como vício não duplica a quest da base", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, vices: ["social_media", "porn"] }));

    expect(ids(selection).filter((id) => id === "social_media")).toHaveLength(1);
    expect(idsAt(selection, "vice")).toEqual(["no_porn"]);
  });

  it("vício cuja quest já entrou pelo foco não ocupa vaga de vício", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, vices: ["procrastination", "porn", "alcohol"] }));
    expect(idsAt(selection, "vice")).toEqual(["no_porn", "no_alcohol"]);
  });

  it("Sem álcool com gatilho Tarde da noite leva Ler 10 minutos", () => {
    const plan = buildPlan(input({ ...NO_LIMITS, vices: ["alcohol"], relapseTrigger: "late_night" }));
    expect(planned(plan, "no_alcohol").substitute).toBe("read_10_min");
  });

  it("sem D2 a abstinência sai sem substituto", () => {
    const plan = buildPlan(input({ ...NO_LIMITS, vices: ["alcohol"], relapseTrigger: null }));
    expect(planned(plan, "no_alcohol").substitute).toBeNull();
  });

  it("quest que não é de abstinência não leva substituto", () => {
    const plan = buildPlan(input({ ...NO_LIMITS, vices: ["alcohol"], relapseTrigger: "stress" }));
    expect(planned(plan, "reading").substitute).toBeNull();
  });

  it("um vício põe o Ajustar o ambiente", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, vices: ["porn"] }));
    expect(idsAt(selection, "environment")).toEqual(["environment"]);
  });

  it("sem vício não há Ajustar o ambiente", () => {
    expect(ids(selectQuests(input(NO_LIMITS)))).not.toContain("environment");
  });

  it("só redes sociais como vício não põe o Ajustar o ambiente", () => {
    expect(ids(selectQuests(input({ ...NO_LIMITS, vices: ["social_media"] })))).not.toContain("environment");
  });

  it("Ajustar o ambiente fica fora do limite de 2 quests de vício", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, vices: ["porn", "alcohol"] }));
    expect(idsAt(selection, "vice")).toHaveLength(2);
    expect(idsAt(selection, "environment")).toEqual(["environment"]);
  });

  it("foco em Drive sem vícios não sugere Sem pornografia", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, areas: weightedAreas("discipline", "career") }));
    for (const restricted of [
      "no_porn",
      "no_alcohol",
      "no_smoking",
      "gaming_limit",
      "environment",
    ] as const) {
      expect(ids(selection)).not.toContain(restricted);
    }
  });

  it("foco em Rest sem ajuda de sono não sugere o acordar", () => {
    const selection = selectQuests(input(NO_LIMITS, { profile: profileBuilder({ focus: "rest" }) }));

    expect(idsAt(selection, "focus")).toEqual(["phone_out_of_bedroom", "morning_sunlight"]);
    expect(ids(selection)).not.toContain("wake_on_time");
    expect(ids(selection)).not.toContain("in_bed_on_time");
  });

  it("joelho em B4 tira Caminhada ou corrida do foco em Body", () => {
    const body = { profile: profileBuilder({ focus: "body" }) };
    const without = selectQuests(input({ ...NO_LIMITS, restrictions: ["shoulder", "back"] }, body));
    const withKnee = selectQuests(input({ ...NO_LIMITS, restrictions: ["shoulder", "back", "knee"] }, body));

    expect(idsAt(without, "focus")).toContain("walk_run");
    expect(idsAt(withKnee, "focus")).not.toContain("walk_run");
  });

  it("sem média de passos o Caminhar não concorre", () => {
    const selection = selectQuests(
      input(NO_LIMITS, { profile: profileBuilder({ focus: "body" }), baseline: null }),
    );
    expect(ids(selection)).not.toContain("steps");
  });

  it("com média de passos o Caminhar concorre", () => {
    const selection = selectQuests(
      input(NO_LIMITS, {
        profile: profileBuilder({ focus: "body" }),
        baseline: baselineBuilder(),
        healthSource: "appleHealth",
      }),
    );
    expect(idsAt(selection, "focus")).toContain("steps");
  });

  it("média de 9.500 passos começa em 10.000", () => {
    const steps = input(
      {},
      { baseline: baselineBuilder({ avgDailySteps: 9500 }), healthSource: "appleHealth" },
    );
    expect(planGoal(quest("steps"), 2, steps)).toEqual({ kind: "steps", start: 10000, target: 10000 });
  });

  it("média de 4.000 passos começa em 5.000 no nível 2 e em 6.000 no nível 3", () => {
    const steps = input(
      {},
      { baseline: baselineBuilder({ avgDailySteps: 4000 }), healthSource: "appleHealth" },
    );

    expect(planGoal(quest("steps"), 2, steps)).toEqual({ kind: "steps", start: 5000, target: 10000 });
    expect(planGoal(quest("steps"), 3, steps)).toEqual({ kind: "steps", start: 6000, target: 10000 });
  });

  describe("corte", () => {
    const sixCandidates = {
      dailyMinutes: 1000,
      areas: weightedAreas("career", "health", "relationships"),
    } as const;

    it("corta a candidata de menor pontuação", () => {
      const profile = profileBuilder({ pillars: { ...profileBuilder().pillars, body: 90 } });
      const roomy = selectQuests(input({ ...sixCandidates, ...NO_LIMITS }, { profile }));
      const selection = selectQuests(input(sixCandidates, { profile }));
      const scores = roomy.flatMap((item) => (item.score === null ? [] : [item.score]));
      const scoreOf = (id: QuestId) => roomy.find((item) => item.questId === id)?.score;

      expect(scoreOf("reach_out")).toBe(Math.min(...scores));
      expect(ids(selection)).toEqual(["water", "social_media", "reading", "focus_block", "push_ups"]);
    });

    it("no empate corta a que entrou por último", () => {
      const selection = selectQuests(input(sixCandidates));
      expect(ids(selection)).toEqual(["water", "social_media", "reading", "focus_block", "push_ups"]);
    });

    it("base e sono ficam quando o limite de quests corta todo o resto", () => {
      const signals = {
        challenge: "light",
        discipline: "stuck_on_basics",
        confidence: 1,
        sleepHelp: "sleep_more",
        wakeTarget: "between_6_7",
      } as const;
      const selection = selectQuests(input(signals, { profile: profileBuilder({ resetType: "starter" }) }));

      expect(ids(selection)).toEqual(["water", "social_media", "wake_on_time", "in_bed_on_time"]);
    });

    it("base e sono ficam mesmo acima do orçamento de minutos", () => {
      const selection = selectQuests(
        input({ dailyMinutes: 0, sleepHelp: "wake_earlier", wakeTarget: "between_6_7" }),
      );
      expect(ids(selection)).toEqual(["water", "social_media", "wake_on_time"]);
    });

    it("plano com uma área só fica abaixo do limite sem completar", () => {
      const selection = selectQuests(input({ dailyMinutes: 1000, areas: weightedAreas("career") }));

      expect(computeDoseLevel(signalsBuilder(), "challenger")).toBe(2);
      expect(ids(selection)).toEqual(["water", "social_media", "reading", "focus_block"]);
    });

    it("orçamento de 30 minutos corta o bloco de foco do perfil padrão", () => {
      expect(ids(selectQuests(input({ dailyMinutes: 30 })))).toEqual(["water", "social_media", "reading"]);
    });

    it("orçamento de 45 minutos mantém o bloco de foco do perfil padrão", () => {
      expect(ids(selectQuests(input({ dailyMinutes: 45 })))).toEqual([
        "water",
        "social_media",
        "reading",
        "focus_block",
      ]);
    });

    it("o corte tira o Ajustar o ambiente junto com a última quest de vício", () => {
      expect(ids(selectQuests(input({ vices: ["junk_food"], dailyMinutes: 45 })))).toEqual([
        "water",
        "social_media",
        "reading",
        "focus_block",
      ]);
    });

    it("o Ajustar o ambiente fica quando o corte deixa outra quest de vício", () => {
      const selection = selectQuests(
        input({ challenge: "hard", vices: ["junk_food", "porn"], dailyMinutes: 1000 }),
      );

      expect(ids(selection)).not.toContain("balanced_meal");
      expect(idsAt(selection, "vice")).toEqual(["no_porn"]);
      expect(idsAt(selection, "environment")).toEqual(["environment"]);
    });
  });

  describe("minutos de cada quest", () => {
    const minutes = (id: QuestId, dose: DoseLevel = 2) => questMinutes(planGoal(quest(id), dose, input()));

    it("treino de força nível 2 custa 30 minutos", () => {
      expect(minutes("strength_training")).toBe(30);
    });

    it("bloco de foco custa 25 minutos por bloco", () => {
      expect(minutes("focus_block")).toBe(25);
      expect(questMinutes({ kind: "amount", unit: "focus_blocks", start: 2, target: 3 })).toBe(50);
    });

    it("limite de redes não gasta minutos", () => {
      expect(minutes("social_media")).toBe(0);
      expect(minutes("gaming_limit", 4)).toBe(0);
    });

    it("horários de sono não gastam minutos", () => {
      expect(questMinutes({ kind: "wake_time", start: 570, target: 480 })).toBe(0);
      expect(questMinutes({ kind: "bedtime", start: 90, target: 0 })).toBe(0);
    });

    it("quest sem tempo na meta custa 5 minutos", () => {
      expect(minutes("reading")).toBe(5);
      expect(minutes("plan_day")).toBe(5);
      expect(minutes("water")).toBe(5);
    });

    it("o Diário custa 5 minutos e não conta como limite de uso", () => {
      expect(minutes("journal")).toBe(5);
    });
  });
});

describe("âncora (passo 7)", () => {
  const anchorsOf = (plan: Plan) => plan.quests.map((item) => item.anchor);

  it("Meditar fica no café da manhã quando ele foi marcado", () => {
    const plan = composePlan(input({ anchors: ["wake_up", "breakfast"] }), [select("meditate")]);
    expect(anchorsOf(plan)).toEqual(["breakfast"]);
  });

  it("a terceira quest da mesma âncora vai para a vizinha", () => {
    const plan = composePlan(input({ anchors: ["wake_up", "breakfast", "lunch"] }), [
      select("water", "base"),
      select("stretching"),
      select("push_ups"),
    ]);
    expect(anchorsOf(plan)).toEqual(["wake_up", "wake_up", "breakfast"]);
  });

  it("com uma âncora só marcada as quests passam de 2 nela", () => {
    const plan = composePlan(input({ anchors: ["lunch"] }), [
      select("water", "base"),
      select("stretching"),
      select("push_ups"),
    ]);
    expect(anchorsOf(plan)).toEqual(["lunch", "lunch", "lunch"]);
  });

  it("âncora padrão não marcada leva a quest para a marcada mais próxima do horário preferido", () => {
    const plan = composePlan(input({ preferredTime: "afternoon", anchors: ["wake_up", "arrive_home"] }), [
      select("reading"),
    ]);
    expect(anchorsOf(plan)).toEqual(["arrive_home"]);
  });

  it("no empate de distância a quest vai para a âncora mais cedo", () => {
    const plan = composePlan(
      input({ preferredTime: "evening", anchors: ["arrive_home", "brush_teeth_night"] }),
      [select("reading")],
    );
    expect(anchorsOf(plan)).toEqual(["arrive_home"]);
  });

  it("Tanto faz manda a quest sem âncora padrão marcada para a âncora mais cedo", () => {
    const plan = composePlan(input({ preferredTime: "any", anchors: ["lunch", "dinner"] }), [
      select("reading"),
    ]);
    expect(anchorsOf(plan)).toEqual(["lunch"]);
  });

  it("âncora escolhida na revisão é mantida no composePlan", () => {
    const plan = composePlan(input({ anchors: ["wake_up"] }), [
      select("reading", "focus", { anchor: "dinner" }),
    ]);
    expect(anchorsOf(plan)).toEqual(["dinner"]);
  });

  it("âncora escolhida na revisão ocupa vaga", () => {
    const plan = composePlan(input({ anchors: ["wake_up", "breakfast"] }), [
      select("reading", "focus", { anchor: "wake_up" }),
      select("water", "base"),
      select("stretching"),
    ]);
    expect(anchorsOf(plan)).toEqual(["wake_up", "wake_up", "breakfast"]);
  });

  describe("acordar no horário", () => {
    const wakeEarlier = (anchors: QuestionnaireSignals["anchors"]) =>
      input({ sleepHelp: "wake_earlier", wakeTarget: "between_6_7", anchors });

    it("acordar no horário fica em Acordar mesmo com as 2 vagas ocupadas", () => {
      const plan = composePlan(wakeEarlier(["wake_up", "breakfast"]), [
        select("water", "base"),
        select("social_media", "base"),
        select("wake_on_time", "sleep"),
      ]);
      expect(anchorsOf(plan)).toEqual(["wake_up", "wake_up", "wake_up"]);
    });

    it("acordar no horário conta na carga de Acordar", () => {
      const plan = composePlan(wakeEarlier(["wake_up", "breakfast"]), [
        select("water", "base"),
        select("social_media", "base"),
        select("wake_on_time", "sleep"),
        select("stretching"),
      ]);
      expect(anchorsOf(plan)).toEqual(["wake_up", "wake_up", "wake_up", "breakfast"]);
    });

    it("o acordar ocupa uma das 2 vagas de Acordar: a quest seguinte de Acordar vai para o Café", () => {
      const plan = composePlan(wakeEarlier(["wake_up", "breakfast"]), [
        select("water", "base"),
        select("wake_on_time", "sleep"),
        select("stretching"),
      ]);
      expect(anchorsOf(plan)).toEqual(["wake_up", "wake_up", "breakfast"]);
    });

    it("sem Acordar marcada, acordar no horário segue a âncora marcada com vaga mais próxima", () => {
      const plan = composePlan(wakeEarlier(["lunch", "dinner"]), [
        select("water", "base"),
        select("social_media", "base"),
        select("wake_on_time", "sleep"),
      ]);
      expect(anchorsOf(plan)).toEqual(["lunch", "lunch", "dinner"]);
    });

    it("âncora escolhida pela pessoa vence a regra do acordar", () => {
      const plan = composePlan(wakeEarlier(["wake_up", "lunch"]), [
        select("water", "base"),
        select("social_media", "base"),
        select("wake_on_time", "sleep", { anchor: "lunch" }),
      ]);
      expect(anchorsOf(plan)).toEqual(["wake_up", "wake_up", "lunch"]);
    });
  });
});

describe("frases observadas com S2 = Acordar mais cedo", () => {
  const anchoredQuests = (anchors: QuestionnaireSignals["anchors"]) =>
    buildPlan(input({ sleepHelp: "wake_earlier", wakeTarget: "between_6_7", anchors })).quests.map(
      (item) => `${item.questId}@${item.anchor}`,
    );

  it("Acordar e Café marcados: o acordar não vai para depois do café da manhã", () => {
    expect(anchoredQuests(["wake_up", "breakfast"])).toEqual([
      "water@wake_up",
      "social_media@wake_up",
      "wake_on_time@wake_up",
      "reading@breakfast",
    ]);
  });

  it("Acordar, Almoço e Deitar marcados: o acordar não vai para depois do almoço", () => {
    expect(anchoredQuests(["wake_up", "lunch", "bedtime"])).toEqual([
      "water@wake_up",
      "social_media@wake_up",
      "wake_on_time@wake_up",
      "reading@bedtime",
    ]);
  });

  it("Acordar e Jantar marcados: o acordar não vai para depois do jantar", () => {
    expect(anchoredQuests(["wake_up", "dinner"])).toEqual([
      "water@wake_up",
      "social_media@wake_up",
      "wake_on_time@wake_up",
      "reading@dinner",
    ]);
  });
});

describe("distribuição na semana", () => {
  it("programa que começa em 2026-11-09 termina em 2027-01-13", () => {
    const plan = buildPlan(input());

    expect(plan.startDate).toBe("2026-11-09");
    expect(plan.endDate).toBe("2027-01-13");
  });

  it("quest de 3× fica nos dias 0, 2 e 4", () => {
    expect(spreadDays([0, 1, 2, 3, 4, 5, 6], 3, 0)).toEqual([0, 2, 4]);
  });

  it("duas quests de 3× não caem nos mesmos dias", () => {
    const plan = composePlan(input(), [select("meditate"), select("morning_sunlight", "area")]);

    expect(planned(plan, "meditate").days).toEqual([0, 2, 4]);
    expect(planned(plan, "morning_sunlight").days).toEqual([1, 3, 5]);
  });

  it("quest diária ocupa os 7 dias e não desloca as outras", () => {
    const plan = composePlan(input(), [select("water", "base"), select("meditate")]);

    expect(planned(plan, "water").days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(planned(plan, "meditate").days).toEqual([0, 2, 4]);
  });

  it.each([
    ["nível 1", { challenge: "light", discipline: "stuck_on_basics", confidence: 1 }],
    ["nível 2", {}],
  ] as const)("o acordar nunca cai no Dia 1 (%s)", (_, dose) => {
    const plan = buildPlan(input({ ...dose, sleepHelp: "wake_earlier", wakeTarget: "between_6_7" }));
    const wake = planned(plan, "wake_on_time");

    expect(wake.days).not.toContain(0);
    expect(wake.days).toHaveLength(wake.frequency);
  });

  it("bloco de foco num programa que começa na quarta fica nos deslocamentos 0, 1, 2, 5 e 6", () => {
    const plan = composePlan(input({}, { startDate: "2026-11-11" }), [select("focus_block")]);
    expect(planned(plan, "focus_block").days).toEqual([0, 1, 2, 5, 6]);
  });

  it.each(["shifts", "chaotic"] as const)("ritmo %s deixa as quests flexíveis", (rhythm) => {
    const plan = buildPlan(input({ rhythm }));

    expect(plan.quests.every((item) => item.flexible)).toBe(true);
    expect(planned(plan, "reading").days).toEqual([0, 1, 2, 4, 5]);
  });

  it.each(["very", "mostly", "weekly_changes"] as const)("ritmo %s deixa as quests fixas", (rhythm) => {
    expect(buildPlan(input({ rhythm })).quests.every((item) => !item.flexible)).toBe(true);
  });

  it("o mesmo input gera o mesmo plano", () => {
    const signals = {
      ...NO_LIMITS,
      vices: ["porn"],
      relapseTrigger: "stress",
      areas: weightedAreas("health"),
    } as const;

    expect(buildPlan(input(signals))).toEqual(buildPlan(input(signals)));
  });
});

describe("dias de treino de hoje", () => {
  it.each([
    ["days_0", 0],
    ["days_1", 1],
    ["days_2_3", 2],
    ["days_4_plus", 4],
  ] as const)("B2 %s conta %i dias de treino", (trainingDays, days) => {
    expect(currentTrainingDays(input({ trainingDays }))).toBe(days);
  });

  it("a faixa 2 ou 3 dias conta como 2 dias de treino", () => {
    expect(currentTrainingDays(input({ trainingDays: "days_2_3" }))).toBe(2);
  });

  it("com o Apple Health, 3,8 treinos por semana contam 3 dias e vencem B2", () => {
    const measured = input(
      { trainingDays: "days_1" },
      { baseline: baselineBuilder({ workoutsPerWeek: 3.8 }), healthSource: "appleHealth" },
    );

    expect(currentTrainingDays(measured)).toBe(3);
  });

  it("o número simulado não vence a resposta de B2", () => {
    const simulated = input(
      { trainingDays: "days_1" },
      { baseline: baselineBuilder({ workoutsPerWeek: 3.8 }), healthSource: "simulated" },
    );

    expect(currentTrainingDays(simulated)).toBe(1);
  });

  it("sem B2 e só com dado simulado, os dias de treino ficam em 0", () => {
    const simulated = input(
      { trainingDays: null },
      { baseline: baselineBuilder({ workoutsPerWeek: 5 }), healthSource: "simulated" },
    );

    expect(currentTrainingDays(simulated)).toBe(0);
  });

  it("Apple Health sem treinos medidos usa B2", () => {
    const noWorkouts = input(
      { trainingDays: "days_4_plus" },
      { baseline: baselineBuilder({ workoutsPerWeek: null }), healthSource: "appleHealth" },
    );

    expect(currentTrainingDays(noWorkouts)).toBe(4);
  });

  it("Apple Health sem leitura usa B2", () => {
    expect(currentTrainingDays(input({ trainingDays: "days_1" }, { healthSource: "appleHealth" }))).toBe(1);
  });

  it("mais de 7 treinos medidos contam 7 dias", () => {
    const measured = input(
      { trainingDays: null },
      { baseline: baselineBuilder({ workoutsPerWeek: 9.5 }), healthSource: "appleHealth" },
    );

    expect(currentTrainingDays(measured)).toBe(7);
  });
});

describe("frequência de partida das quests de treino", () => {
  it("com 4 ou mais em B2, o treino de força começa em 4×", () => {
    const plan = composePlan(input({ equipment: ["gym"], trainingDays: "days_4_plus" }), [
      select("strength_training"),
    ]);

    expect(plan.doseLevel).toBe(2);
    expect(planned(plan, "strength_training")).toMatchObject({ frequency: 4 });
    expect(planned(plan, "strength_training").days).toHaveLength(4);
  });

  it("com 4 ou mais, a corrida para no alvo de 3×", () => {
    expect(weekFrequency(quest("walk_run"), 2, 7, 4)).toBe(3);
  });

  it("com Nenhum em B2, flexões começam como hoje: 1× no nível 1 e 2× no nível 2", () => {
    expect(weekFrequency(quest("push_ups"), 1, 7, 0)).toBe(1);
    expect(weekFrequency(quest("push_ups"), 2, 7, 0)).toBe(2);
  });

  it("dias de treino não mexem em quests fora do treino: meditar 3×, passos 7×, caminhar depois da refeição 3×", () => {
    expect(weekFrequency(quest("meditate"), 2, 7, 6)).toBe(3);
    expect(weekFrequency(quest("steps"), 2, 7, 1)).toBe(7);
    expect(weekFrequency(quest("post_meal_walk"), 2, 7, 6)).toBe(3);
  });

  it("a dose alta ainda vence quando passa dos dias de treino: flexões no nível 4 com 1 dia ficam em 4×", () => {
    expect(weekFrequency(quest("push_ups"), 4, 7, 1)).toBe(4);
  });

  it("os dias de treino não passam dos dias disponíveis", () => {
    expect(weekFrequency(quest("stretching"), 2, 4, 7)).toBe(4);
  });

  it("o número simulado não muda a frequência de partida do treino de força", () => {
    const selection = [select("strength_training")];
    const simulated = input(
      { equipment: ["gym"], trainingDays: "days_1" },
      { baseline: baselineBuilder({ workoutsPerWeek: 3 }), healthSource: "simulated" },
    );
    const answeredOnly = input({ equipment: ["gym"], trainingDays: "days_1" });

    expect(planned(composePlan(simulated, selection), "strength_training").frequency).toBe(2);
    expect(composePlan(simulated, selection).quests).toEqual(composePlan(answeredOnly, selection).quests);
  });
});

describe("dias da semana 1", () => {
  it("os 7 dias da semana 1 começam no Dia 1 e marcam os dias da quest", () => {
    expect(weekOneDays("2026-11-11", [0, 3, 5])).toEqual([
      { date: "2026-11-11", scheduled: true },
      { date: "2026-11-12", scheduled: false },
      { date: "2026-11-13", scheduled: false },
      { date: "2026-11-14", scheduled: true },
      { date: "2026-11-15", scheduled: false },
      { date: "2026-11-16", scheduled: true },
      { date: "2026-11-17", scheduled: false },
    ]);
  });

  it("o acordar não aparece marcado no Dia 1", () => {
    const plan = buildPlan(input({ sleepHelp: "wake_earlier", wakeTarget: "between_6_7" }));
    const wake = planned(plan, "wake_on_time");
    const week = weekOneDays(plan.startDate, wake.days);

    expect(week[0]).toEqual({ date: plan.startDate, scheduled: false });
    expect(week.filter((day) => day.scheduled)).toHaveLength(wake.frequency);
  });
});

describe("revisão (passo 8)", () => {
  const w1Selection = [select("water", "base"), select("social_media", "base"), select("reading")];

  it("Leitura tem como alternativas duas quests de Drive que não estão no plano", () => {
    const alternatives = questAlternatives(input(), w1Selection, "reading");

    expect(alternatives).toEqual(["focus_block", "plan_day"]);
    expect(alternatives.every((id) => quest(id).pillar === "drive")).toBe(true);
  });

  it("alternativa nunca é quest de vício nem quest barrada pelos filtros", () => {
    const body = input({ restrictions: ["knee", "shoulder", "back"] });
    const alternatives = questAlternatives(body, [select("stretching")], "stretching");

    expect(alternatives).not.toContain("walk_run");
    expect(alternatives).not.toContain("push_ups");
    expect(questAlternatives(input(), w1Selection, "social_media")).not.toContain("no_porn");
  });

  it("quest sem alternativa no pilar devolve lista vazia", () => {
    expect(questAlternatives(input(), [select("reach_out")], "reach_out")).toEqual([]);
  });

  it("trocar uma quest mantém as outras com os mesmos dias", () => {
    const original = [select("water", "base"), select("meditate"), select("morning_sunlight", "area")];
    const swapped = [select("water", "base"), select("journal"), select("morning_sunlight", "area")];

    const before = composePlan(input(), original);
    const after = composePlan(input(), swapped);

    expect(planned(after, "water").days).toEqual(planned(before, "water").days);
    expect(planned(after, "morning_sunlight").days).toEqual(planned(before, "morning_sunlight").days);
    expect(planned(after, "journal").days).toEqual(planned(before, "meditate").days);
  });

  it("composePlan da seleção do próprio planner dá o mesmo plano do buildPlan", () => {
    const plannerInput = input({ ...NO_LIMITS, vices: ["alcohol"], areas: weightedAreas("health") });
    expect(composePlan(plannerInput, selectQuests(plannerInput))).toEqual(buildPlan(plannerInput));
  });

  it("remover uma quest monta o plano sem ela", () => {
    const plan = composePlan(input(), w1Selection.slice(0, 2));
    expect(ids(plan.quests)).toEqual(["water", "social_media"]);
  });
});

describe("entrada inválida", () => {
  it("recusa startDate 2026-02-30", () => {
    const error = thrown(() => buildPlan(input({}, { startDate: "2026-02-30" })));

    expect(error).toBeInstanceOf(EngineError);
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "startDate" } });
  });

  it("recusa medianWakeTime 25:00", () => {
    const error = thrown(() => buildPlan(input({}, { medianWakeTime: "25:00" })));
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "medianWakeTime" } });
  });

  it("recusa quest repetida na seleção", () => {
    const error = thrown(() => composePlan(input(), [select("reading"), select("reading", "area")]));
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "selection" } });
  });

  it("recusa Caminhada ou corrida com joelho na seleção", () => {
    const error = thrown(() => composePlan(input({ restrictions: ["knee"] }), [select("walk_run")]));
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "selection" } });
  });

  it("recusa o acordar na seleção sem horário-alvo de S3", () => {
    const error = thrown(() => composePlan(input({ wakeTarget: null }), [select("wake_on_time", "sleep")]));
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "selection" } });
  });

  it("recusa o Caminhar na seleção sem média de passos", () => {
    const error = thrown(() =>
      composePlan(
        input({}, { baseline: baselineBuilder({ avgDailySteps: null }), healthSource: "appleHealth" }),
        [select("steps")],
      ),
    );
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "selection" } });
  });
});

describe("leitura de saúde que não foi medida", () => {
  const bodyFocus = (healthSource: "simulated" | "appleHealth") =>
    input(NO_LIMITS, {
      profile: profileBuilder({ focus: "body" }),
      baseline: baselineBuilder({ avgDailySteps: 8000 }),
      healthSource,
    });

  it("HS-R3: 8.000 passos simulados não põem Caminhar no plano nem nas alternativas", () => {
    const simulated = bodyFocus("simulated");
    const selection = selectQuests(simulated);

    const bodyQuest = selection.find((item) => quest(item.questId).pillar === "body");
    if (!bodyQuest) throw new Error("expected a Body quest in the plan");

    expect(ids(selection)).not.toContain("steps");
    expect(questAlternatives(simulated, selection, bodyQuest.questId)).not.toContain("steps");
    expect(ids(selectQuests(bodyFocus("appleHealth")))).toContain("steps");
  });

  it("HS-R4: Caminhar na seleção com passos simulados é INVALID_PLAN_INPUT", () => {
    const error = thrown(() => composePlan(bodyFocus("simulated"), [select("steps")]));

    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "selection" } });
    expect(() => planGoal(quest("steps"), 2, bodyFocus("simulated"))).toThrow(EngineError);
  });

  it("HS-R5: acordar simulado às 09:30 começa no alvo de S3, igual a sem dados de sono", () => {
    const wake = (medianWakeTime: string | null, healthSource: "simulated" | null) =>
      planGoal(
        quest("wake_on_time"),
        2,
        input({ sleepHelp: "wake_earlier", wakeTarget: "between_7_8" }, { medianWakeTime, healthSource }),
      );

    expect(wake("09:30", "simulated")).toEqual({ kind: "wake_time", start: 480, target: 480 });
    expect(wake("09:30", "simulated")).toEqual(wake(null, null));
  });
});

describe("sem dados de saúde", () => {
  it("monta o plano com sono e foco em Body sem baseline nem horário medido", () => {
    const plan = buildPlan(
      input(
        { ...NO_LIMITS, sleepHelp: "sleep_more", wakeTarget: "between_6_7" },
        { profile: profileBuilder({ focus: "body" }), baseline: null, medianWakeTime: null },
      ),
    );

    expect(planned(plan, "wake_on_time").goal).toEqual({ kind: "wake_time", start: 420, target: 420 });
    expect(planned(plan, "in_bed_on_time").goal).toEqual({ kind: "bedtime", start: 1380, target: 1380 });
    expect(ids(plan.quests)).not.toContain("steps");
    expect(idsAt(plan.quests, "focus")).toHaveLength(2);
  });

  it("baseline com passos e sem sono usa a média de passos e o alvo de S3", () => {
    const plan = buildPlan(
      input(
        { ...NO_LIMITS, sleepHelp: "wake_earlier", wakeTarget: "between_7_8" },
        {
          profile: profileBuilder({ focus: "body" }),
          baseline: baselineBuilder({ avgDailySteps: 4000, avgSleepHours: null }),
          healthSource: "appleHealth",
          medianWakeTime: null,
        },
      ),
    );

    expect(planned(plan, "steps").goal).toEqual({ kind: "steps", start: 6750, target: 10000 });
    expect(planned(plan, "wake_on_time").goal).toEqual({ kind: "wake_time", start: 480, target: 480 });
  });
});

describe("caso trabalhado W1 (perfil padrão do questionário)", () => {
  const signals = deriveSignals(answersBuilder());
  const profile = buildProfile({ signals, baseline: null, healthSource: null });
  const plan = buildPlan({
    signals,
    profile,
    baseline: null,
    healthSource: null,
    medianWakeTime: null,
    startDate: "2026-11-09",
  });

  it("perfil com foco em Drive, tipo Challenger e nível de dose 2", () => {
    expect(profile.focus).toBe("drive");
    expect(profile.resetType).toBe("challenger");
    expect(plan.doseLevel).toBe(2);
  });

  it("sai com água, limite de redes e bloco de foco; a leitura não cabe nos 30 minutos", () => {
    expect(
      plan.quests.map(({ questId, anchor, frequency, days }) => ({ questId, anchor, frequency, days })),
    ).toEqual([
      { questId: "water", anchor: "wake_up", frequency: 7, days: [0, 1, 2, 3, 4, 5, 6] },
      { questId: "social_media", anchor: "wake_up", frequency: 7, days: [0, 1, 2, 3, 4, 5, 6] },
      { questId: "focus_block", anchor: "breakfast", frequency: 5, days: [0, 1, 2, 3, 4] },
    ]);
    expect(planned(plan, "focus_block").score).toBeCloseTo(0.865, 10);
    expect(plan.quests.reduce((sum, item) => sum + item.minutes, 0)).toBe(30);
  });

  it("o bloco de foco preferido por F1 entra no passo 3, empata com a leitura e fica, porque o empate corta a que entrou por último", () => {
    const selectionInput = {
      signals,
      profile,
      baseline: null,
      healthSource: null,
      medianWakeTime: null,
      startDate: "2026-11-09",
    } as const;
    const roomy = selectQuests({ ...selectionInput, signals: { ...signals, dailyMinutes: 1000 } });
    const tight = selectQuests(selectionInput);
    const score = (id: QuestId) => roomy.find((item) => item.questId === id)?.score ?? Number.NaN;

    expect(idsAt(roomy, "focus")).toEqual(["focus_block", "reading"]);
    expect(score("focus_block")).toBeCloseTo(score("reading"), 10);
    expect(ids(tight)).not.toContain("reading");
    expect(idsAt(tight, "focus")).toEqual(["focus_block"]);
  });

  it("começa em 2026-11-09 e termina no Dia 66, 2027-01-13", () => {
    expect(plan).toMatchObject({ startDate: "2026-11-09", endDate: "2027-01-13" });
  });
});

describe("respostas do questionário na seleção", () => {
  it("com Disciplina, pornografia e álcool em D1 põem sem pornografia e sem álcool no plano", () => {
    const answers = answersBuilder({ A2: ["discipline"], D1: ["porn", "alcohol"], D2: "stress" });
    const signals = { ...deriveSignals(answers), ...NO_LIMITS };
    const profile = buildProfile({ signals, baseline: null, healthSource: null });

    expect(idsAt(selectQuests(input(signals, { profile })), "vice")).toEqual(["no_porn", "no_alcohol"]);
  });

  it("com Disciplina, redes sociais e álcool em D1 põem só sem álcool no passo dos vícios", () => {
    const answers = answersBuilder({ A2: ["discipline"], D1: ["social_media", "alcohol"], D2: "stress" });
    const signals = { ...deriveSignals(answers), ...NO_LIMITS };
    const profile = buildProfile({ signals, baseline: null, healthSource: null });

    expect(idsAt(selectQuests(input(signals, { profile })), "vice")).toEqual(["no_alcohol"]);
  });
});

describe("quest preferida pelas respostas de área (passos 3 e 4)", () => {
  const BODY_AREA = { ...NO_LIMITS, areas: weightedAreas("career", "health") };

  it("sem resposta de área, os passos 3 e 4 seguem a pontuação", () => {
    expect(preferredQuests(signalsBuilder(), QUEST_CATALOG)).toEqual([]);
    expect(idsAt(selectQuests(input(BODY_AREA)), "focus")).toEqual(["reading", "focus_block"]);
    expect(idsAt(selectQuests(input(BODY_AREA)), "area")).toEqual(["push_ups"]);
  });

  it("a quest preferida por F1 vence a de maior pontuação no foco", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, workFocuses: ["organization"] }));

    expect(idsAt(selection, "focus")).toEqual(["plan_day", "focus_block"]);
  });

  it("a preferida pela resposta da área vence no passo 4", () => {
    const selection = selectQuests(input({ ...BODY_AREA, healthGoals: ["lose_weight"] }));

    expect(idsAt(selection, "area")).toEqual(["post_meal_walk"]);
  });

  it("a preferida guarda a própria pontuação para o corte", () => {
    const selection = selectQuests(input({ ...BODY_AREA, healthGoals: ["lose_weight"] }));
    const walk = selection.find((item) => item.questId === "post_meal_walk");

    expect(walk?.score).toBeTypeOf("number");
  });

  it("a preferida da primeira resposta entra antes da segunda", () => {
    const learnFirst = selectQuests(input({ ...NO_LIMITS, workFocuses: ["learn_new", "organization"] }));
    const organizeFirst = selectQuests(input({ ...NO_LIMITS, workFocuses: ["organization", "learn_new"] }));

    expect(idsAt(learnFirst, "focus")).toEqual(["study", "plan_day"]);
    expect(idsAt(organizeFirst, "focus")).toEqual(["plan_day", "study"]);
  });

  it("duas respostas com a mesma quest preferida rendem uma preferida só", () => {
    expect(preferredQuests(signalsBuilder({ purposeFocuses: ["faith", "family"] }), QUEST_CATALOG)).toEqual([
      "gratitude",
    ]);
  });

  it("Ganhar força sem academia prefere flexões", () => {
    const withoutGym = availableQuests({ restrictions: [], equipment: [], modalities: [] });
    const withGym = availableQuests({ restrictions: [], equipment: ["gym"], modalities: [] });
    const goals = signalsBuilder({ healthGoals: ["gain_strength"] });

    expect(preferredQuests(goals, withoutGym)).toEqual(["push_ups"]);
    expect(preferredQuests(goals, withGym)).toEqual(["strength_training"]);
  });

  it("Ganhar força com ombro e sem academia volta à pontuação", () => {
    const shoulder = { ...BODY_AREA, restrictions: ["shoulder"] } as const;
    const byScore = selectQuests(input(shoulder));
    const withGoal = selectQuests(input({ ...shoulder, healthGoals: ["gain_strength"] }));

    const eligible = availableQuests({ restrictions: ["shoulder"], equipment: [], modalities: [] });

    expect(preferredQuests(signalsBuilder({ healthGoals: ["gain_strength"] }), eligible)).toEqual([]);
    expect(idsAt(withGoal, "area")).toEqual(idsAt(byScore, "area"));
    expect(idsAt(withGoal, "area")).toHaveLength(1);
  });

  it("com o foco em Body, a preferida de B1 entra no passo 3", () => {
    const selection = selectQuests(
      input({ ...BODY_AREA, healthGoals: ["energy_sleep"] }, { profile: profileBuilder({ focus: "body" }) }),
    );

    expect(idsAt(selection, "focus")[0]).toBe("stretching");
  });
});

describe("vaga de movimento", () => {
  const DOSE_1 = { challenge: "light", discipline: "stuck_on_basics", confidence: 1 } as const;
  const starter = { profile: profileBuilder({ resetType: "starter" }) };

  it("EB-R2: B2 Nenhum põe Caminhar depois de uma refeição no passo de movimento, com pontuação nula", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, trainingDays: "days_0" }));

    expect(selection.filter((item) => item.step === "movement")).toEqual([
      { questId: "post_meal_walk", step: "movement", score: null },
    ]);
    expect(ids(selection).slice(0, 3)).toEqual(["water", "social_media", "post_meal_walk"]);
  });

  it("EB-R2: a vaga de movimento fica quando o limite de quests corta todo o resto", () => {
    const selection = selectQuests(
      input(
        { ...DOSE_1, sleepHelp: "wake_earlier", wakeTarget: "between_6_7", trainingDays: "days_0" },
        starter,
      ),
    );

    expect(computeDoseLevel(signalsBuilder(DOSE_1), "starter")).toBe(1);
    expect(ids(selection)).toEqual(["water", "social_media", "wake_on_time", "post_meal_walk"]);
  });

  it("EB-R2: a vaga de movimento fica acima do orçamento de minutos", () => {
    const selection = selectQuests(input({ dailyMinutes: 0, trainingDays: "days_0" }));

    expect(ids(selection)).toEqual(["water", "social_media", "post_meal_walk"]);
  });

  it("EB-R2: com Dormir mais horas na dose 1, base, sono e vaga ficam todos, acima do limite de 4", () => {
    const selection = selectQuests(
      input(
        { ...DOSE_1, sleepHelp: "sleep_more", wakeTarget: "between_6_7", trainingDays: "days_0" },
        starter,
      ),
    );

    expect(ids(selection)).toEqual([
      "water",
      "social_media",
      "wake_on_time",
      "in_bed_on_time",
      "post_meal_walk",
    ]);
  });

  it("EB-R2: o foco e as áreas não escolhem a quest da vaga de novo", () => {
    const selection = selectQuests(
      input(
        {
          ...NO_LIMITS,
          trainingDays: "days_0",
          areas: weightedAreas("health"),
          healthGoals: ["lose_weight"],
        },
        { profile: profileBuilder({ focus: "body" }) },
      ),
    );

    expect(ids(selection).filter((id) => id === "post_meal_walk")).toHaveLength(1);
    expect(idsAt(selection, "movement")).toEqual(["post_meal_walk"]);
  });

  it.each([
    ["joelho", "knee"],
    ["quadril", "hip"],
  ] as const)("EB-R3: %s em B4 troca a vaga por Alongamento", (_label, restriction) => {
    const selection = selectQuests(
      input({ ...NO_LIMITS, trainingDays: "days_0", restrictions: [restriction] }),
    );

    expect(idsAt(selection, "movement")).toEqual(["stretching"]);
    expect(ids(selection)).not.toContain("post_meal_walk");
  });

  it("EB-R3: tornozelo em B4 mantém Caminhar depois de uma refeição", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, trainingDays: "days_0", restrictions: ["ankle"] }));

    expect(idsAt(selection, "movement")).toEqual(["post_meal_walk"]);
  });

  it.each([["days_1"], ["days_2_3"], ["days_4_plus"], [null]] as const)(
    "EB-R5: B2 %s não abre a vaga de movimento",
    (trainingDays) => {
      const selection = selectQuests(input({ ...NO_LIMITS, trainingDays }));

      expect(idsAt(selection, "movement")).toEqual([]);
    },
  );

  const TREADMILL_AT_HOME = { trainingDays: "days_0", equipment: ["treadmill"] } as const;

  it.each([["walk_street"], ["treadmill"]] as const)(
    "MT-R17: esteira em B5 e %s em B7 com B2 Nenhum põe a esteira na vaga",
    (modality) => {
      const selection = selectQuests(input({ ...NO_LIMITS, ...TREADMILL_AT_HOME, modalities: [modality] }));

      expect(selection.filter((item) => item.step === "movement")).toEqual([
        { questId: "treadmill", step: "movement", score: null },
      ]);
      expect(ids(selection)).not.toContain("post_meal_walk");
    },
  );

  it("MT-R17: esteira sem B7 de caminhada fica com Caminhar depois de uma refeição", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, ...TREADMILL_AT_HOME, modalities: ["weights"] }));

    expect(idsAt(selection, "movement")).toEqual(["post_meal_walk"]);
  });

  it("MT-R17: caminhar em B7 sem esteira em B5 fica com Caminhar depois de uma refeição", () => {
    const selection = selectQuests(
      input({ ...NO_LIMITS, trainingDays: "days_0", modalities: ["walk_street"] }),
    );

    expect(idsAt(selection, "movement")).toEqual(["post_meal_walk"]);
  });

  it("MT-R17: joelho com esteira vai para Alongamento", () => {
    const selection = selectQuests(
      input({ ...NO_LIMITS, ...TREADMILL_AT_HOME, modalities: ["treadmill"], restrictions: ["knee"] }),
    );

    expect(idsAt(selection, "movement")).toEqual(["stretching"]);
  });

  it("MT-R17: tornozelo tira a esteira e a vaga fica com Caminhar depois de uma refeição", () => {
    const selection = selectQuests(
      input({ ...NO_LIMITS, ...TREADMILL_AT_HOME, modalities: ["treadmill"], restrictions: ["ankle"] }),
    );

    expect(idsAt(selection, "movement")).toEqual(["post_meal_walk"]);
  });

  it("MT-R17: esteira na vaga não sai no corte com S9 = 15", () => {
    const selection = selectQuests(
      input({ ...DOSE_1, ...TREADMILL_AT_HOME, modalities: ["treadmill"], dailyMinutes: 15 }, starter),
    );

    expect(idsAt(selection, "movement")).toEqual(["treadmill"]);
    expect(ids(selection)).toEqual(["water", "social_media", "treadmill"]);
  });
});

describe("modalidade preferida (B7)", () => {
  const base = { profile: profileBuilder(), areaPillars: new Set<never>(), covered: new Set<never>() };

  it("MT-R15: Musculação em B7 soma 0,2 ao treino de força", () => {
    const without = scoreQuest(quest("strength_training"), { ...base, modalities: [] });

    expect(scoreQuest(quest("strength_training"), { ...base, modalities: ["weights"] })).toBeCloseTo(
      without + 0.2,
      10,
    );
  });

  it("MT-R15: a modalidade não soma nada às quests de outra modalidade", () => {
    const without = scoreQuest(quest("cycling"), { ...base, modalities: [] });

    expect(scoreQuest(quest("cycling"), { ...base, modalities: ["weights"] })).toBeCloseTo(without, 10);
  });

  it("MT-R16: natação não pontua nenhuma quest", () => {
    for (const candidate of QUEST_CATALOG) {
      const without = scoreQuest(candidate, { ...base, modalities: [] });
      expect(scoreQuest(candidate, { ...base, modalities: ["swimming"] }), candidate.id).toBeCloseTo(
        without,
        10,
      );
    }
  });

  it("MT-R16: duas modalidades da mesma quest somam 0,2 uma vez só", () => {
    const without = scoreQuest(quest("walk_run"), { ...base, modalities: [] });

    expect(scoreQuest(quest("walk_run"), { ...base, modalities: ["walk_street", "run"] })).toBeCloseTo(
      without + 0.2,
      10,
    );
  });

  it.each([
    ["walk_street", ["walk_run", "post_meal_walk", "steps"]],
    ["run", ["walk_run"]],
    ["treadmill", ["treadmill"]],
    ["bike", ["cycling"]],
    ["weights", ["strength_training"]],
    ["bodyweight", ["push_ups", "sit_ups"]],
    ["stretch_yoga", ["stretching"]],
  ] as const)("MT-R16: %s favorece %j", (modality, favored) => {
    const raised = QUEST_CATALOG.filter(
      (candidate) =>
        scoreQuest(candidate, { ...base, modalities: [modality] }) >
        scoreQuest(candidate, { ...base, modalities: [] }) + 0.1,
    ).map((candidate) => candidate.id);

    expect(raised.sort()).toEqual([...favored].sort());
  });

  it("MT-R15: a modalidade decide a quest de Body na escolha por pontuação", () => {
    const signals = { ...NO_LIMITS, areas: weightedAreas("health"), equipment: ["bike"] } as const;
    const withoutPreference = selectQuests(input(signals));
    const withBike = selectQuests(input({ ...signals, modalities: ["bike"] }));

    expect(idsAt(withoutPreference, "area")).not.toContain("cycling");
    expect(idsAt(withBike, "area")).toEqual(["cycling"]);
  });

  it("MT-R19: esteira de partida 25 min entra com 25 min no orçamento", () => {
    const regular = input({
      recentActivity: "regular_training",
      equipment: ["treadmill"],
      modalities: ["treadmill"],
    });

    expect(questMinutes(planGoal(quest("treadmill"), 2, regular))).toBe(25);
    expect(questMinutes(planGoal(quest("treadmill"), 2, input()))).toBe(15);
  });
});

describe("EB-R4: o bônus de atributo novo ignora a base universal", () => {
  const profile = profileBuilder({ focus: "body" });
  const scoreWith = (id: QuestId, covered: readonly Attribute[]) =>
    scoreQuest(quest(id), { profile, areaPillars: new Set(), covered: new Set(covered), modalities: [] });

  it("EB-R4: com só a base no plano, Flexões ganha os 0,2 de atributo novo", () => {
    const selection = selectQuests(input({ ...NO_LIMITS, sleepHelp: "no" }, { profile }));
    const pushUps = selection.find((item) => item.questId === "push_ups");

    expect(ids(selection).slice(0, 3)).toEqual(["water", "social_media", "push_ups"]);
    expect(pushUps?.score).toBeCloseTo(scoreWith("push_ups", []), 10);
    expect(pushUps?.score).toBeCloseTo(scoreWith("push_ups", ["STR", "CON", "FOC", "DIS"]) + 0.2, 10);
  });

  it("EB-R4: Bloco de foco ganha os 0,2 mesmo com Limite de redes no plano", () => {
    const selection = selectQuests(input(NO_LIMITS));
    const focusBlock = selection.find((item) => item.questId === "focus_block");
    const drive = profileBuilder();
    const afterReading = (covered: readonly Attribute[]) =>
      scoreQuest(quest("focus_block"), {
        profile: drive,
        areaPillars: new Set(),
        covered: new Set(covered),
        modalities: [],
      });

    expect(idsAt(selection, "focus")).toEqual(["reading", "focus_block"]);
    expect(focusBlock?.score).toBeCloseTo(afterReading(["WIS", "FOC"]), 10);
    expect(focusBlock?.score).toBeCloseTo(afterReading(["WIS", "FOC", "DIS"]) + 0.2, 10);
  });
});

describe("caso reproduzido sem movimento", () => {
  const REPRODUCED: Answers = {
    A1: "neutral",
    A2: ["health", "mental", "discipline"],
    B1: ["lose_weight"],
    B2: "days_0",
    B3: "no_time",
    B4: ["none"],
    B5: ["none"],
    B6: ["none"],
    B7: ["none"],
    B8: { activity: "prefer_not" },
    C1: ["anxiety"],
    C2: ["phone"],
    D1: ["social_media"],
    D2: "stress",
    S1: "ok",
    S2: "wake_earlier",
    S3: "between_6_7",
    S4: "inconsistent",
    S5: "mostly",
    S6: "need_structure",
    S7: 5,
    S8: "light",
    S9: "min_30",
    S10: "morning",
    S11: ["wake_up", "breakfast", "lunch", "dinner"],
    S12: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
  };
  const { B1: _b1, B3: _b3, B4: _b4, ...withoutHealthBlock } = REPRODUCED;

  const planFrom = (answers: Answers) => {
    const signals = deriveSignals(answers);
    const profile = buildProfile({ signals, baseline: null, healthSource: null });
    const plan = buildPlan({
      signals,
      profile,
      baseline: null,
      healthSource: null,
      medianWakeTime: null,
      startDate: "2026-11-09",
    });
    return { profile, plan };
  };

  it("EB-R6: Saúde, Mental e Disciplina com B2 Nenhum na dose 1 sai com água, redes, acordar e Caminhar depois de uma refeição", () => {
    const { profile, plan } = planFrom(REPRODUCED);

    expect(profile.focus).toBe("body");
    expect(profile.resetType).toBe("starter");
    expect(plan.doseLevel).toBe(1);
    expect(ids(plan.quests)).toEqual(["water", "social_media", "wake_on_time", "post_meal_walk"]);
    expect(planned(plan, "post_meal_walk")).toMatchObject({
      step: "movement",
      anchor: "lunch",
      frequency: 2,
      minutes: 5,
      score: null,
    });
  });

  it("EB-R6: com Joelho em B4 a vaga do caso reproduzido é Alongamento", () => {
    const { plan } = planFrom({ ...REPRODUCED, B4: ["knee"] });

    expect(idsAt(plan.quests, "movement")).toEqual(["stretching"]);
  });

  it("EB-R6: Mental e Disciplina sem Saúde, com B2 Nenhum, também sai com a caminhada", () => {
    const { profile, plan } = planFrom({ ...withoutHealthBlock, A2: ["mental", "discipline"] });

    expect(profile.resetType).toBe("starter");
    expect(profile.pillars.body).toBe(45);
    expect(plan.doseLevel).toBe(1);
    expect(ids(plan.quests)).toEqual(["water", "social_media", "wake_on_time", "post_meal_walk"]);
  });
});

describe("dias da semana escolhidos na S12", () => {
  const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
  const WORK_DAYS = [1, 2, 3, 4, 5];
  const MON_WED_FRI = [1, 3, 5];
  /** 2026-11-09 is a Monday; the next six dates cover every weekday as Day 1. */
  const START_DATES = Array.from({ length: 7 }, (_, offset) => addDays("2026-11-09", offset));
  const PRACTICE_QUESTS = QUEST_CATALOG.filter(followsAvailableWeekdays);

  const weekdaysOf = (startDate: string, days: readonly number[]) =>
    days.map((offset) => weekdayOf(addDays(startDate, offset))).sort((a, b) => a - b);

  it("WA-R4: só as quests de alvo menor que 7 obedecem", () => {
    expect(ids(PRACTICE_QUESTS.map((item) => ({ questId: item.id }))).sort()).toEqual(
      [
        "cycling",
        "environment",
        "focus_block",
        "kindness",
        "meditate",
        "push_ups",
        "reach_out",
        "reading",
        "sit_ups",
        "strength_training",
        "stretching",
        "study",
        "treadmill",
        "values_review",
        "walk_run",
      ].sort(),
    );
    for (const item of QUEST_CATALOG) {
      if (item.frequency.target === 7) expect(followsAvailableWeekdays(item), item.id).toBe(false);
    }
  });

  it("WA-R4: com seg, qua e sex, água, redes, dormir e abstinência ficam nos 7 dias", () => {
    for (const id of ["water", "social_media", "in_bed_on_time", "no_alcohol", "post_meal_walk"] as const) {
      expect(availableDays(quest(id), "2026-11-09", MON_WED_FRI), id).toEqual(EVERY_DAY);
    }
    const plan = composePlan(input({ availableWeekdays: MON_WED_FRI }), [
      select("water", "base"),
      select("social_media", "base"),
    ]);

    expect(planned(plan, "water")).toMatchObject({ frequency: 7, days: EVERY_DAY });
    expect(planned(plan, "social_media")).toMatchObject({ frequency: 7, days: EVERY_DAY });
  });

  it("WA-R4: acordar no horário segue sem o Dia 1, fora da S12", () => {
    expect(availableDays(quest("wake_on_time"), "2026-11-09", MON_WED_FRI)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("WA-R5: com dias úteis, nada de prática cai no sábado ou no domingo", () => {
    for (const startDate of START_DATES) {
      for (const item of PRACTICE_QUESTS) {
        expect(weekdaysOf(startDate, availableDays(item, startDate, WORK_DAYS)), item.id).toEqual(WORK_DAYS);
      }
    }
  });

  it("WA-R5: com seg, qua e sex, os dias de prática ficam em seg, qua e sex qualquer que seja o Dia 1", () => {
    for (const startDate of START_DATES) {
      for (const item of PRACTICE_QUESTS) {
        expect(weekdaysOf(startDate, availableDays(item, startDate, MON_WED_FRI)), item.id).toEqual(
          MON_WED_FRI,
        );
      }
    }
  });

  it("WA-R5: focus_block com dias úteis e sábado fica só nos dias úteis", () => {
    const days = availableDays(quest("focus_block"), "2026-11-11", [...WORK_DAYS, 6]);

    expect(weekdaysOf("2026-11-11", days)).toEqual(WORK_DAYS);
  });

  it("WA-R5: focus_block só com sábado e domingo cai nos dias da S12", () => {
    const days = availableDays(quest("focus_block"), "2026-11-11", [0, 6]);

    expect(weekdaysOf("2026-11-11", days)).toEqual([0, 6]);
  });

  it("WA-R6: com seg, qua e sex, um treino 2× cai em dois desses dias", () => {
    const plan = composePlan(input({ availableWeekdays: MON_WED_FRI }), [select("push_ups")]);

    expect(plan.doseLevel).toBe(2);
    expect(planned(plan, "push_ups")).toMatchObject({ frequency: 2, days: [0, 2] });
    expect(weekdaysOf(plan.startDate, planned(plan, "push_ups").days)).toEqual([1, 3]);
  });

  it("WA-R6: com seg, qua e sex, dose 4 não passa de 2×", () => {
    const plan = composePlan(input({ ...NO_LIMITS, availableWeekdays: MON_WED_FRI }), [
      select("push_ups"),
      select("meditate"),
    ]);

    expect(plan.doseLevel).toBe(4);
    expect(planned(plan, "push_ups").frequency).toBe(2);
    expect(planned(plan, "meditate").frequency).toBe(2);
  });

  it("WA-R6: com dias úteis, leitura começa em 4×", () => {
    const plan = composePlan(input({ availableWeekdays: WORK_DAYS }, { startDate: "2026-11-18" }), [
      select("reading"),
    ]);

    expect(planned(plan, "reading")).toMatchObject({ frequency: 4, days: [0, 1, 2, 5] });
    expect(weekdaysOf(plan.startDate, planned(plan, "reading").days)).toEqual([1, 3, 4, 5]);
  });

  it("WA-R6: com 1 dia só, toda quest de prática começa em 1×", () => {
    const saturday = [6];
    for (const item of PRACTICE_QUESTS) {
      const available = availableDays(item, "2026-11-09", saturday);
      expect(available, item.id).toEqual([5]);
      for (const dose of [1, 2, 3, 4] as const) {
        expect(weekFrequency(item, dose, startDayLimit(item, available, saturday), 7, 7), item.id).toBe(1);
      }
    }
  });

  it("WA-R6: com os 7 dias, o teto de início não corta nenhuma quest do catálogo", () => {
    for (const startDate of START_DATES) {
      for (const item of QUEST_CATALOG) {
        const available = availableDays(item, startDate, EVERY_DAY);
        const limit = startDayLimit(item, available, EVERY_DAY);
        for (const dose of [1, 2, 3, 4] as const) {
          for (let days = 0; days <= 7; days++) {
            expect(weekFrequency(item, dose, limit, days, days), item.id).toBe(
              weekFrequency(item, dose, available.length, days, days),
            );
          }
        }
      }
    }
  });

  it("WA-R13: availableWeekdays vazio lança INVALID_PLAN_INPUT", () => {
    const error = thrown(() => buildPlan(input({ availableWeekdays: [] })));

    expect(error).toBeInstanceOf(EngineError);
    expect(error).toMatchObject({ code: "INVALID_PLAN_INPUT", details: { field: "availableWeekdays" } });
  });
});
