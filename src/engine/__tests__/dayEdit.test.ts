import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import type { CompletionDayXp, CompletionRecord, DayXp, LocalDate, QuestId, XpEntry } from "@/engine/types";
import {
  type CompletionPlanInput,
  planCompletion,
  planUndo,
  programSummary,
  rebuildDayBonuses,
  type UndoPlanInput,
} from "@/engine/xp";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function doneOn(questId: QuestId, days: readonly number[], minimal = false): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal }));
}

function amounts(entries: readonly XpEntry[]): { kind: string; amount: number }[] {
  return entries.map(({ kind, amount }) => ({ kind, amount }));
}

function kindsByDay(days: readonly DayXp[]): Record<LocalDate, string[]> {
  return Object.fromEntries(days.map(({ date, entries }) => [date, entries.map(({ kind }) => kind)]));
}

const WATER = weekItemBuilder("water");
const PUSH_UPS = weekItemBuilder("push_ups", { goal: 10 });
const TWO_QUESTS = {
  weeks: [weekPlanBuilder(1, [WATER, PUSH_UPS])],
  quests: [programQuestBuilder("water"), programQuestBuilder("push_ups")],
};
const WATER_ONLY = {
  weeks: [weekPlanBuilder(1, [WATER])],
  quests: [programQuestBuilder("water")],
};

function completion(overrides: Partial<CompletionPlanInput> = {}): CompletionPlanInput {
  return {
    program: PROGRAM,
    ...TWO_QUESTS,
    questId: "water",
    date: START,
    today: START,
    energy: null,
    completions: [],
    priorCompletions: 0,
    paidMilestones: [],
    ...overrides,
  };
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

const invalid = (field: string) => ({ code: "INVALID_PROGRESS_INPUT", details: { field } });

describe("XP no dia difícil (R154)", () => {
  const week5 = {
    weeks: [weekPlanBuilder(5, [PUSH_UPS, weekItemBuilder("wake_on_time", { goal: 540 })])],
    quests: [programQuestBuilder("push_ups"), programQuestBuilder("wake_on_time")],
    date: day(29),
    today: day(29),
  };

  it("flexões na semana 5 com energia baixa valem 12 + 5 XP", () => {
    const plan = planCompletion(completion({ ...week5, questId: "push_ups", energy: "low" }));

    expect(plan.minimal).toBe(true);
    expect(amounts(plan.questXp)).toEqual([
      { kind: "quest", amount: 12 },
      { kind: "start_bonus", amount: 5 },
    ]);
  });

  it("flexões na semana 2 com energia baixa valem 25 + 10 XP", () => {
    const plan = planCompletion(
      completion({
        weeks: [weekPlanBuilder(1, [PUSH_UPS])],
        quests: [programQuestBuilder("push_ups")],
        questId: "push_ups",
        date: day(8),
        today: day(8),
        energy: "low",
      }),
    );

    expect(plan.minimal).toBe(false);
    expect(amounts(plan.questXp)).toEqual([
      { kind: "quest", amount: 25 },
      { kind: "start_bonus", amount: 10 },
    ]);
  });

  it("acordar com energia baixa pede o horário e vale 25 + 10 XP", () => {
    const plan = planCompletion(completion({ ...week5, questId: "wake_on_time", energy: "low" }));

    expect(plan.minimal).toBe(false);
    expect(amounts(plan.questXp)).toEqual([
      { kind: "quest", amount: 25 },
      { kind: "start_bonus", amount: 10 },
    ]);
  });

  it("sem check-in nenhuma quest é mínima", () => {
    const plan = planCompletion(completion({ ...week5, questId: "push_ups", energy: null }));

    expect(plan.minimal).toBe(false);
    expect(plan.questXp.map(({ amount }) => amount)).toEqual([25, 10]);
  });
});

describe("concluir (R157)", () => {
  it("concluir na semana 1 vale 25 + 10 XP", () => {
    const plan = planCompletion(completion());

    expect(plan.questXp).toEqual([
      { kind: "quest", amount: 25, date: START, questId: "water", weekNumber: null, streakDays: null },
      { kind: "start_bonus", amount: 10, date: START, questId: "water", weekNumber: null, streakDays: null },
    ]);
  });

  it("a 22ª conclusão vale 25 XP", () => {
    expect(amounts(planCompletion(completion({ priorCompletions: 21 })).questXp)).toEqual([
      { kind: "quest", amount: 25 },
    ]);
  });

  it("concluir ontem depois de hoje ainda paga o bônus quando a soma fica em 21", () => {
    const plan = planCompletion(
      completion({
        ...WATER_ONLY,
        date: day(1),
        today: day(2),
        completions: doneOn("water", [2]),
        priorCompletions: 19,
      }),
    );

    expect(amounts(plan.questXp)).toEqual([
      { kind: "quest", amount: 25 },
      { kind: "start_bonus", amount: 10 },
    ]);
    expect(plan.laterQuestXp.map(({ date, entries }) => ({ date, xp: amounts(entries) }))).toEqual([
      {
        date: day(2),
        xp: [
          { kind: "quest", amount: 25 },
          { kind: "start_bonus", amount: 10 },
        ],
      },
    ]);
  });

  it("conclusão de outra quest em hoje não conta para o bônus de ontem", () => {
    const plan = planCompletion(
      completion({
        date: day(1),
        today: day(2),
        completions: doneOn("push_ups", [2]),
        priorCompletions: 20,
      }),
    );

    expect(amounts(plan.questXp)).toEqual([
      { kind: "quest", amount: 25 },
      { kind: "start_bonus", amount: 10 },
    ]);
  });

  it("concluir anteontem lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => planCompletion(completion({ date: day(1), today: day(3) })))).toMatchObject(
      invalid("date"),
    );
  });

  it("concluir amanhã lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => planCompletion(completion({ date: day(2), today: day(1) })))).toMatchObject(
      invalid("date"),
    );
  });

  it("concluir quest fora do dia lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => planCompletion(completion({ questId: "reading" })))).toMatchObject(invalid("quest"));
  });

  it("concluir quest já feita não soma a conclusão de novo no bônus do dia", () => {
    const plan = planCompletion(completion({ completions: doneOn("water", [1]), ...WATER_ONLY }));

    expect(kindsByDay(plan.days)).toEqual({ [START]: ["full_day"] });
  });
});

describe("recálculo dos dias seguintes (R158)", () => {
  it("concluir a última quest de ontem dá o dia completo de ontem e recalcula hoje", () => {
    const plan = planCompletion(
      completion({
        questId: "push_ups",
        date: day(1),
        today: day(2),
        completions: [...doneOn("water", [1, 2]), ...doneOn("push_ups", [2])],
      }),
    );

    expect(plan.days.map(({ date }) => date)).toEqual([day(1), day(2)]);
    expect(kindsByDay(plan.days)).toEqual({ [day(1)]: ["full_day"], [day(2)]: ["full_day"] });
  });

  it("com contrato de 7 dias, completar ontem paga o marco em ontem e não em hoje", () => {
    const program = { ...PROGRAM, streakContract: 7 as const };
    const plan = planCompletion(
      completion({
        program,
        ...WATER_ONLY,
        date: day(7),
        today: day(8),
        completions: doneOn("water", [1, 2, 3, 4, 5, 6, 8]),
      }),
    );

    expect(kindsByDay(plan.days)).toEqual({
      [day(7)]: ["full_day", "streak_milestone"],
      [day(8)]: ["full_day"],
    });
  });

  it("marco pago antes do dia editado não é pago de novo", () => {
    const program = { ...PROGRAM, streakContract: 7 as const };
    const plan = planCompletion(
      completion({
        program,
        ...WATER_ONLY,
        date: day(9),
        today: day(9),
        completions: doneOn("water", [1, 2, 3, 4, 5, 6, 7, 8]),
        paidMilestones: [7],
      }),
    );

    expect(kindsByDay(plan.days)).toEqual({ [day(9)]: ["full_day"] });
  });

  it("editar hoje recalcula só hoje", () => {
    const plan = planCompletion(completion({ date: day(3), today: day(3) }));

    expect(plan.days.map(({ date }) => date)).toEqual([day(3)]);
  });

  it("no Dia 67 o recálculo para no Dia 66", () => {
    const plan = planCompletion(completion({ ...WATER_ONLY, date: day(66), today: day(67) }));

    expect(plan.days.map(({ date }) => date)).toEqual([day(66)]);
    expect(kindsByDay(plan.days)).toEqual({ [day(66)]: ["full_day"] });
  });

  it("rebuildDayBonuses devolve vazio quando o dia de partida vem depois de hoje", () => {
    expect(
      rebuildDayBonuses({
        program: PROGRAM,
        ...WATER_ONLY,
        completions: [],
        from: day(4),
        today: day(3),
        paidMilestones: [],
      }),
    ).toEqual([]);
  });
});

describe("desfazer (R159)", () => {
  it("desfazer a última quest tira o dia completo", () => {
    const completions = [...doneOn("water", [1]), ...doneOn("push_ups", [1])];
    const plan = planUndo({
      program: PROGRAM,
      ...TWO_QUESTS,
      questId: "push_ups",
      date: START,
      today: START,
      completions,
      priorCompletions: 0,
      paidMilestones: [],
    });

    expect(kindsByDay(plan.days)).toEqual({ [START]: [] });
  });

  it("desfazer ontem recalcula hoje", () => {
    const program = { ...PROGRAM, streakContract: 7 as const };
    const plan = planUndo({
      program,
      ...WATER_ONLY,
      questId: "water",
      date: day(7),
      today: day(8),
      completions: doneOn("water", [1, 2, 3, 4, 5, 6, 7, 8]),
      priorCompletions: 0,
      paidMilestones: [],
    });

    expect(kindsByDay(plan.days)).toEqual({ [day(7)]: [], [day(8)]: ["full_day"] });
  });

  it("desfazer em anteontem lança INVALID_PROGRESS_INPUT", () => {
    expect(
      thrown(() =>
        planUndo({
          program: PROGRAM,
          ...TWO_QUESTS,
          questId: "water",
          date: day(1),
          today: day(3),
          completions: doneOn("water", [1]),
          priorCompletions: 0,
          paidMilestones: [],
        }),
      ),
    ).toMatchObject(invalid("date"));
  });
});

describe("bônus de início na ordem dos dias (R157)", () => {
  function laterAmounts(days: readonly CompletionDayXp[]) {
    return days.map(({ date, entries }) => ({ date, xp: amounts(entries) }));
  }

  function undoWater(overrides: Partial<UndoPlanInput>) {
    return planUndo({
      program: PROGRAM,
      ...WATER_ONLY,
      questId: "water",
      date: day(1),
      today: day(2),
      completions: doneOn("water", [1, 2]),
      priorCompletions: 20,
      paidMilestones: [],
      ...overrides,
    });
  }

  it("concluir hoje não muda o XP de outra conclusão", () => {
    const plan = planCompletion(
      completion({ ...WATER_ONLY, date: day(2), today: day(2), completions: doneOn("water", [1]) }),
    );

    expect(plan.laterQuestXp).toEqual([]);
  });

  it("concluir ontem como a 21ª tira o bônus de início de hoje", () => {
    const plan = planCompletion(
      completion({
        ...WATER_ONLY,
        date: day(1),
        today: day(2),
        completions: doneOn("water", [2]),
        priorCompletions: 20,
      }),
    );

    expect(amounts(plan.questXp)).toEqual([
      { kind: "quest", amount: 25 },
      { kind: "start_bonus", amount: 10 },
    ]);
    expect(laterAmounts(plan.laterQuestXp)).toEqual([{ date: day(2), xp: [{ kind: "quest", amount: 25 }] }]);
  });

  it("com 21 conclusões antes de ontem, nem ontem nem hoje ganham bônus de início", () => {
    const plan = planCompletion(
      completion({
        ...WATER_ONLY,
        date: day(1),
        today: day(2),
        completions: doneOn("water", [2]),
        priorCompletions: 21,
      }),
    );

    expect(amounts(plan.questXp)).toEqual([{ kind: "quest", amount: 25 }]);
    expect(laterAmounts(plan.laterQuestXp)).toEqual([{ date: day(2), xp: [{ kind: "quest", amount: 25 }] }]);
  });

  it("desfazer ontem devolve o bônus de início a hoje", () => {
    expect(laterAmounts(undoWater({}).laterQuestXp)).toEqual([
      {
        date: day(2),
        xp: [
          { kind: "quest", amount: 25 },
          { kind: "start_bonus", amount: 10 },
        ],
      },
    ]);
  });

  it("a conclusão mínima de hoje recalculada continua com metade do XP", () => {
    const completions = [...doneOn("water", [1]), ...doneOn("water", [2], true)];

    expect(laterAmounts(undoWater({ completions }).laterQuestXp)).toEqual([
      {
        date: day(2),
        xp: [
          { kind: "quest", amount: 12 },
          { kind: "start_bonus", amount: 5 },
        ],
      },
    ]);
  });

  it("desfazer hoje não recalcula ontem", () => {
    expect(undoWater({ date: day(2) }).laterQuestXp).toEqual([]);
  });
});

describe("dia completo uma vez só (R160)", () => {
  it("concluir, desfazer e concluir de novo dá um bônus de dia completo", () => {
    const fullDays = (days: readonly DayXp[]) =>
      days.flatMap(({ entries }) => entries).filter(({ kind }) => kind === "full_day").length;
    const water = doneOn("water", [1]);
    const pushUps = doneOn("push_ups", [1]);

    const first = planCompletion(completion({ questId: "push_ups", completions: water }));
    const undo = planUndo({
      program: PROGRAM,
      ...TWO_QUESTS,
      questId: "push_ups",
      date: START,
      today: START,
      completions: [...water, ...pushUps],
      priorCompletions: 0,
      paidMilestones: [],
    });
    const again = planCompletion(completion({ questId: "push_ups", completions: water }));

    expect([fullDays(first.days), fullDays(undo.days), fullDays(again.days)]).toEqual([1, 0, 1]);
  });
});

describe("resumo do programa (R164)", () => {
  const summary = (today: LocalDate, totalXp: number, completions: readonly CompletionRecord[] = []) =>
    programSummary({ program: PROGRAM, ...WATER_ONLY, completions, today, totalXp });

  it("no Dia 1 o resumo mostra dia 1, nível 1 e streak 0", () => {
    expect(summary(START, 0)).toEqual({
      dayNumber: 1,
      totalDays: 66,
      phase: "foundation",
      level: { level: 1, levelXp: 0, nextLevelXp: 160 },
      overallStreak: 0,
    });
  });

  it("com 200 XP o resumo mostra nível 2 com 40 de 200", () => {
    expect(summary(START, 200).level).toEqual({ level: 2, levelXp: 40, nextLevelXp: 200 });
  });

  it("o streak geral conta os dias seguidos até hoje", () => {
    expect(summary(day(3), 0, doneOn("water", [1, 2])).overallStreak).toBe(2);
  });

  it("no Dia 67 a fase é after", () => {
    expect(summary(day(67), 0)).toMatchObject({ dayNumber: 67, phase: "after" });
  });
});
