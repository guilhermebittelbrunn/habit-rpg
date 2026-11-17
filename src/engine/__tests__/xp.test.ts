import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { reviewWeek, weekStartDate } from "@/engine/progression";
import type { AttributeScores, CompletionRecord, LocalDate, QuestId, WeekPlan } from "@/engine/types";
import {
  completionXp,
  currentAttributes,
  cycleDay1Attributes,
  dayBonusXp,
  isFullDay,
  levelForXp,
  levelProgress,
  overallStreak,
  projectDay66Attributes,
  questStreak,
  questStreakSteps,
  weekBonusXp,
  xpForLevel,
} from "@/engine/xp";
import {
  profileBuilder,
  programInfoBuilder,
  programQuestBuilder,
  reviewInputBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;
const DAY1: AttributeScores = profileBuilder().day1Attributes;

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function doneOn(questId: QuestId, days: readonly number[], minimal = false): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal }));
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

const PUSH_UPS_ITEM = weekItemBuilder("push_ups", { goal: 10, frequency: 2, days: [0, 3] });

describe("XP da conclusão (R117 a R119)", () => {
  const xpOf = (overrides: Partial<Parameters<typeof completionXp>[0]> = {}) =>
    completionXp({
      questId: "reading",
      date: START,
      minimal: false,
      minimalPhase: false,
      priorCompletions: 30,
      ...overrides,
    });

  it("conclusão vale 25 XP (mantido do original) (R117)", () => {
    expect(xpOf()).toEqual([
      { kind: "quest", amount: 25, date: START, questId: "reading", weekNumber: null, streakDays: null },
    ]);
  });

  it("a 21ª conclusão ainda ganha o bônus de início (R118)", () => {
    expect(xpOf({ priorCompletions: 20 }).map(({ kind, amount }) => ({ kind, amount }))).toEqual([
      { kind: "quest", amount: 25 },
      { kind: "start_bonus", amount: 10 },
    ]);
  });

  it("a 22ª conclusão vale só 25 (R118)", () => {
    expect(xpOf({ priorCompletions: 21 }).map(({ kind }) => kind)).toEqual(["quest"]);
  });

  it("versão mínima no dia difícil vale 12 XP e bônus de início de 5 (R119)", () => {
    expect(
      xpOf({ minimal: true, priorCompletions: 0 }).map(({ kind, amount }) => ({ kind, amount })),
    ).toEqual([
      { kind: "quest", amount: 12 },
      { kind: "start_bonus", amount: 5 },
    ]);
  });

  it("versão mínima na semana 2 da quest vale 25 XP (R119)", () => {
    expect(
      xpOf({ minimal: true, minimalPhase: true, priorCompletions: 0 }).map(({ amount }) => amount),
    ).toEqual([25, 10]);
  });
});

describe("bônus do dia (R120 e R123)", () => {
  const weeks: WeekPlan[] = [weekPlanBuilder(1, [weekItemBuilder("water"), PUSH_UPS_ITEM])];
  const quests = [programQuestBuilder("water"), programQuestBuilder("push_ups")];
  const bonus = (
    completions: readonly CompletionRecord[],
    dayNumber: number,
    overrides: Partial<Parameters<typeof dayBonusXp>[0]> = {},
  ) =>
    dayBonusXp({
      program: PROGRAM,
      weeks,
      quests,
      completions,
      date: day(dayNumber),
      paidMilestones: [],
      ...overrides,
    });

  it("concluir a última quest do dia dá +25 (R120)", () => {
    expect(bonus([...doneOn("water", [1]), ...doneOn("push_ups", [1])], 1)).toEqual([
      { kind: "full_day", amount: 25, date: START, questId: null, weekNumber: null, streakDays: null },
    ]);
  });

  it("dia com uma quest faltando não ganha o bônus (R120)", () => {
    expect(bonus(doneOn("water", [1]), 1)).toEqual([]);
  });

  it("desfazer devolve o bônus do dia (R120)", () => {
    const both = [...doneOn("water", [1]), ...doneOn("push_ups", [1])];
    const undone = both.filter((completion) => completion.questId !== "push_ups");

    expect(bonus(both, 1)).toHaveLength(1);
    expect(bonus(undone, 1)).toEqual([]);
  });

  it("a versão mínima conta para o dia completo (R120)", () => {
    expect(bonus([...doneOn("water", [1], true), ...doneOn("push_ups", [1], true)], 1)).toHaveLength(1);
  });

  it("dia sem quest agendada não ganha o bônus (R120)", () => {
    expect(
      bonus([], 2, {
        weeks: [weekPlanBuilder(1, [PUSH_UPS_ITEM])],
        quests: [programQuestBuilder("push_ups")],
      }),
    ).toEqual([]);
  });

  it("isFullDay é a mesma condição do bônus de dia completo (R120)", () => {
    const cases = [
      { completions: [...doneOn("water", [1]), ...doneOn("push_ups", [1])], date: day(1) },
      { completions: doneOn("water", [1]), date: day(1) },
      { completions: [], date: day(2), weeks: [weekPlanBuilder(1, [PUSH_UPS_ITEM])] },
    ];
    const state = { program: PROGRAM, weeks, quests, paidMilestones: [] };

    expect(cases.map((input) => isFullDay({ ...state, ...input }))).toEqual([true, false, false]);
    expect(
      cases.map((input) => dayBonusXp({ ...state, ...input }).some((entry) => entry.kind === "full_day")),
    ).toEqual([true, false, false]);
  });

  it("quest graduada não conta para o dia completo depois da graduação (D52)", () => {
    const graduated = programQuestBuilder("push_ups", { status: "graduated", statusSince: day(7) });

    expect(bonus(doneOn("water", [8]), 8, { quests: [programQuestBuilder("water"), graduated] })).toEqual([
      expect.objectContaining({ kind: "full_day" }),
    ]);
  });

  const waterOnly = {
    weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
    quests: [programQuestBuilder("water")],
  };
  const sevenDays = doneOn("water", [1, 2, 3, 4, 5, 6, 7]);

  it("contrato de 7 dias paga +50 no sétimo dia seguido (R123)", () => {
    const program = { ...PROGRAM, streakContract: 7 as const };

    expect(bonus(sevenDays, 7, { ...waterOnly, program })).toEqual([
      expect.objectContaining({ kind: "full_day" }),
      { kind: "streak_milestone", amount: 50, date: day(7), questId: null, weekNumber: null, streakDays: 7 },
    ]);
    expect(bonus(sevenDays, 6, { ...waterOnly, program }).map(({ kind }) => kind)).toEqual(["full_day"]);
  });

  it("sem contrato o streak de 7 dias não paga marco (R123)", () => {
    expect(bonus(sevenDays, 7, waterOnly).map(({ kind }) => kind)).toEqual(["full_day"]);
  });

  it("contrato de 14 não paga o marco de 7 (R123)", () => {
    const program = { ...PROGRAM, streakContract: 14 as const };

    expect(bonus(sevenDays, 7, { ...waterOnly, program }).map(({ kind }) => kind)).toEqual(["full_day"]);
  });

  it("com contrato de 14, o streak de 14 paga +100 uma vez e o de 7 não paga nada (R123)", () => {
    const program = { ...PROGRAM, streakContract: 14 as const };
    const fourteenDays = doneOn(
      "water",
      Array.from({ length: 14 }, (_, index) => index + 1),
    );
    const milestoneOf = (dayNumber: number, paidMilestones: readonly number[] = []) =>
      bonus(fourteenDays, dayNumber, { ...waterOnly, program, paidMilestones }).filter(
        ({ kind }) => kind === "streak_milestone",
      );

    expect(milestoneOf(7)).toEqual([]);
    expect(milestoneOf(14)).toEqual([expect.objectContaining({ amount: 100, streakDays: 14 })]);
    expect(milestoneOf(14, [14])).toEqual([]);
  });

  it("o marco do contrato paga uma vez só por programa (R123)", () => {
    const program = { ...PROGRAM, streakContract: 7 as const };
    const eightDays = doneOn("water", [1, 2, 3, 4, 5, 6, 7, 8]);

    expect(
      bonus(eightDays, 8, { ...waterOnly, program, paidMilestones: [7] }).map(({ kind }) => kind),
    ).toEqual(["full_day"]);
  });
});

describe("XP da semana e da graduação (R121 e R122)", () => {
  it("semana com 80% no total ganha +100 (R121)", () => {
    expect(weekBonusXp(4, "2026-12-06", 4, 5)).toEqual([
      { kind: "week", amount: 100, date: "2026-12-06", questId: null, weekNumber: 4, streakDays: null },
    ]);
  });

  it("semana com 79% não ganha (R121)", () => {
    expect(weekBonusXp(4, "2026-12-06", 79, 100)).toEqual([]);
  });

  it("semana sem nada agendado não ganha (R121)", () => {
    expect(weekBonusXp(10, "2027-01-13", 0, 0)).toEqual([]);
  });

  const graduationWeek = (pushUpsDone: readonly number[]) => {
    const week = weekPlanBuilder(5, [
      weekItemBuilder("reading", { goal: 5, frequency: 5, days: [0, 1, 2, 3, 4] }),
      PUSH_UPS_ITEM,
    ]);
    const start = weekStartDate(START, 5);
    const at = (offsets: readonly number[], questId: QuestId) =>
      offsets.map((offset) => ({ questId, date: addDays(start, offset), minimal: false }));
    return reviewWeek(
      reviewInputBuilder({
        program: PROGRAM,
        week,
        quests: [programQuestBuilder("reading"), programQuestBuilder("push_ups")],
        completions: [...at([0, 1, 2, 3, 4], "reading"), ...at(pushUpsDone, "push_ups")],
        notes: { reading: { automaticity: 8, liking: null } },
        previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
      }),
    );
  };

  it("graduar dá +200 (R122)", () => {
    expect(graduationWeek([0]).xp).toContainEqual({
      kind: "graduation",
      amount: 200,
      date: "2026-12-13",
      questId: "reading",
      weekNumber: 5,
      streakDays: null,
    });
  });

  it("a quest graduada conta no total da semana (R121)", () => {
    const result = graduationWeek([0]);

    expect(result).toMatchObject({ done: 6, scheduled: 7 });
    expect(result.xp).toContainEqual(expect.objectContaining({ kind: "week", amount: 100, weekNumber: 5 }));
  });

  it("semana abaixo de 80% no total não ganha o bônus da semana (R121)", () => {
    const result = reviewWeek(
      reviewInputBuilder({
        program: PROGRAM,
        week: weekPlanBuilder(5, [PUSH_UPS_ITEM]),
        quests: [programQuestBuilder("push_ups")],
        completions: [{ questId: "push_ups", date: weekStartDate(START, 5), minimal: false }],
      }),
    );

    expect(result.xp).toEqual([]);
  });
});

describe("nível (R124)", () => {
  it("160 XP é nível 2", () => {
    expect(levelForXp(160)).toBe(2);
  });

  it("159 XP é nível 1", () => {
    expect(levelForXp(159)).toBe(1);
    expect(levelForXp(0)).toBe(1);
  });

  it("10.000 XP é nível 15", () => {
    expect(levelForXp(10_000)).toBe(15);
  });

  it("o nível n começa em 40·n² XP", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(160);
    expect(xpForLevel(15)).toBe(9000);
  });

  it("o progresso do nível conta o XP dentro do nível atual", () => {
    expect(levelProgress(200)).toEqual({ level: 2, levelXp: 40, nextLevelXp: 200 });
    expect(levelProgress(0)).toEqual({ level: 1, levelXp: 0, nextLevelXp: 160 });
  });
});

describe("atributos atuais (R125)", () => {
  it("concluir Leitura soma 1 em WIS e 1 em FOC (mantido do original)", () => {
    expect(currentAttributes(DAY1, doneOn("reading", [1]))).toEqual({ ...DAY1, WIS: 51, FOC: 51 });
  });

  it("a versão mínima também soma pontos", () => {
    expect(currentAttributes(DAY1, doneOn("push_ups", [1, 2], true))).toEqual({
      ...DAY1,
      STR: 52,
      CON: 52,
    });
  });
});

describe("atributos do Dia 1 de um ciclo (NC-R10)", () => {
  it("o primeiro ciclo parte do Dia 1 do perfil", () => {
    expect(cycleDay1Attributes(DAY1, [])).toEqual(DAY1);
  });

  it("o ciclo seguinte parte do Dia 1 do perfil mais as conclusões dos ciclos anteriores", () => {
    const earlier = [...doneOn("reading", [1, 2, 3]), ...doneOn("push_ups", [4], true)];

    expect(cycleDay1Attributes(DAY1, earlier)).toEqual({ ...DAY1, WIS: 53, FOC: 53, STR: 51, CON: 51 });
  });

  it("o Dia 1 do ciclo seguinte é igual aos atributos do fim do anterior", () => {
    const earlier = doneOn("reading", [1, 5, 9]);

    expect(cycleDay1Attributes(DAY1, earlier)).toEqual(currentAttributes(DAY1, earlier));
  });
});

describe("streak geral (R126)", () => {
  const FIVE: readonly QuestId[] = ["water", "social_media", "reading", "push_ups", "sit_ups"];
  const fiveWeeks = [
    weekPlanBuilder(
      1,
      FIVE.map((questId) => weekItemBuilder(questId)),
    ),
  ];
  const fiveQuests = FIVE.map((questId) => programQuestBuilder(questId));
  const doneByDay = (counts: readonly number[]) =>
    counts.flatMap((count, index) => FIVE.slice(0, count).flatMap((questId) => doneOn(questId, [index + 1])));
  const streak = (completions: readonly CompletionRecord[], today: number) =>
    overallStreak({ program: PROGRAM, weeks: fiveWeeks, quests: fiveQuests, completions, today: day(today) });

  it("4 de 5 quests mantém o streak geral", () => {
    expect(streak(doneByDay([5, 4, 4]), 3)).toBe(3);
  });

  it("3 de 5 zera", () => {
    expect(streak(doneByDay([5, 5, 3]), 4)).toBe(0);
  });

  it("hoje incompleto não quebra o streak", () => {
    expect(streak(doneByDay([5, 5, 1]), 3)).toBe(2);
  });

  it("dia sem quest agendada não conta nem quebra", () => {
    const pushUps = (completions: readonly CompletionRecord[], today: number) =>
      overallStreak({
        program: PROGRAM,
        weeks: [weekPlanBuilder(1, [PUSH_UPS_ITEM])],
        quests: [programQuestBuilder("push_ups")],
        completions,
        today: day(today),
      });

    expect(pushUps(doneOn("push_ups", [1, 4]), 4)).toBe(2);
    expect(pushUps(doneOn("push_ups", [1, 4]), 6)).toBe(2);
  });

  it("antes do Dia 1 o streak é 0", () => {
    expect(streak([], 0)).toBe(0);
  });
});

describe("streak por quest (R127)", () => {
  const weeks = [weekPlanBuilder(1, [weekItemBuilder("reading")])];
  const streak = (doneDays: readonly number[], today: number) =>
    questStreak({
      program: PROGRAM,
      weeks,
      questId: "reading",
      completions: doneOn("reading", doneDays),
      today: day(today),
    });

  it("uma falta isolada depois de 3 cumprimentos não zera o streak (KB-6)", () => {
    expect(streak([1, 2, 3, 5], 5)).toBe(4);
  });

  it("falta perdoada não soma ao streak", () => {
    expect(streak([1, 2, 3], 5)).toBe(3);
  });

  it("uma falta depois de 2 cumprimentos zera", () => {
    expect(streak([1, 2, 4], 4)).toBe(1);
  });

  it("duas faltas seguidas zeram", () => {
    expect(streak([1, 2, 3, 6], 6)).toBe(1);
  });

  it("a falta perdoada só volta a valer depois de 3 cumprimentos novos", () => {
    expect(streak([1, 2, 3, 5, 6, 8], 8)).toBe(1);
    expect(streak([1, 2, 3, 5, 6, 7, 9], 9)).toBe(7);
  });

  it("a ocorrência de hoje ainda não feita não quebra o streak", () => {
    expect(streak([1, 2], 3)).toBe(2);
  });

  it("dias sem a quest não quebram o streak", () => {
    expect(
      questStreak({
        program: PROGRAM,
        weeks: [weekPlanBuilder(1, [PUSH_UPS_ITEM])],
        questId: "push_ups",
        completions: doneOn("push_ups", [1, 4, 8]),
        today: day(9),
      }),
    ).toBe(3);
  });

  it("VS-R12: questStreakSteps devolve o streak depois de cada ocorrência e termina no questStreak", () => {
    const input = {
      program: PROGRAM,
      weeks,
      questId: "reading" as const,
      completions: doneOn("reading", [1, 2, 3, 5, 6]),
      today: day(8),
    };

    expect(questStreakSteps(input)).toEqual([
      { date: day(1), streak: 1 },
      { date: day(2), streak: 2 },
      { date: day(3), streak: 3 },
      { date: day(4), streak: 3 },
      { date: day(5), streak: 4 },
      { date: day(6), streak: 5 },
      { date: day(7), streak: 0 },
    ]);
    expect(questStreak(input)).toBe(0);
  });
});

describe("projeção do Dia 66 (R128)", () => {
  const readingWeek = weekPlanBuilder(1, [weekItemBuilder("reading")]);
  const project = (overrides: Partial<Parameters<typeof projectDay66Attributes>[0]> = {}) =>
    projectDay66Attributes({
      program: PROGRAM,
      day1: DAY1,
      completions: [],
      week: readingWeek,
      quests: [programQuestBuilder("reading")],
      fromDate: START,
      ...overrides,
    });

  it("projeção no Dia 1 soma todas as ocorrências da semana 1 repetidas até o Dia 66", () => {
    expect(project()).toEqual({ ...DAY1, WIS: 116, FOC: 116 });
    expect(
      project({ week: weekPlanBuilder(1, [PUSH_UPS_ITEM]), quests: [programQuestBuilder("push_ups")] }),
    ).toEqual({ ...DAY1, STR: 69, CON: 69 });
  });

  it("conclusão feita entra na projeção", () => {
    expect(project({ completions: doneOn("reading", [1]), fromDate: day(2) })).toEqual(project());
    expect(project({ completions: doneOn("reading", [1]), fromDate: day(1) })).toEqual(project());
  });

  it("falta passada sai da projeção", () => {
    expect(project({ fromDate: day(2) })).toEqual({ ...DAY1, WIS: 115, FOC: 115 });
  });

  it("quest graduada para de projetar", () => {
    const graduated = programQuestBuilder("reading", { status: "graduated", statusSince: day(35) });

    expect(
      project({ quests: [graduated], completions: doneOn("reading", [1, 2]), fromDate: day(36) }),
    ).toEqual({ ...DAY1, WIS: 52, FOC: 52 });
  });

  it("depois do Dia 66 a projeção é só o que foi feito", () => {
    expect(project({ completions: doneOn("reading", [1]), fromDate: day(67) })).toEqual({
      ...DAY1,
      WIS: 51,
      FOC: 51,
    });
  });
});

describe("determinismo e entrada inválida (R130 e R131)", () => {
  const weeks = [weekPlanBuilder(1, [weekItemBuilder("water"), PUSH_UPS_ITEM])];
  const quests = [programQuestBuilder("water"), programQuestBuilder("push_ups")];
  const completions = [...doneOn("water", [1, 2, 3]), ...doneOn("push_ups", [1])];

  it("o mesmo input gera o mesmo streak e a mesma projeção (R130)", () => {
    const streakInput = { program: PROGRAM, weeks, quests, completions, today: day(3) };
    const projectionInput = {
      program: PROGRAM,
      day1: DAY1,
      completions,
      week: weeks[0] as WeekPlan,
      quests,
      fromDate: day(3),
    };

    expect(overallStreak(streakInput)).toBe(overallStreak(streakInput));
    expect(projectDay66Attributes(projectionInput)).toEqual(projectDay66Attributes(projectionInput));
  });

  it("recusa a data 2026-02-30 no bônus do dia (R131)", () => {
    expect(
      thrown(() =>
        dayBonusXp({ program: PROGRAM, weeks, quests, completions, date: "2026-02-30", paidMilestones: [] }),
      ),
    ).toMatchObject(invalid("date"));
  });

  it("recusa hoje fora do formato no streak (R131)", () => {
    expect(
      thrown(() => overallStreak({ program: PROGRAM, weeks, quests, completions, today: "9/11/2026" })),
    ).toMatchObject(invalid("date"));
    expect(
      thrown(() => questStreak({ program: PROGRAM, weeks, questId: "water", completions, today: "" })),
    ).toMatchObject(invalid("date"));
  });

  it("recusa projeção a partir de data inválida (R131)", () => {
    expect(
      thrown(() =>
        projectDay66Attributes({
          program: PROGRAM,
          day1: DAY1,
          completions,
          week: weeks[0] as WeekPlan,
          quests,
          fromDate: "2026-13-01",
        }),
      ),
    ).toMatchObject(invalid("date"));
  });

  it("recusa conclusão de quest fora do catálogo nos atributos (R131)", () => {
    expect(
      thrown(() =>
        currentAttributes(DAY1, [{ questId: "teleport" as QuestId, date: START, minimal: false }]),
      ),
    ).toMatchObject(invalid("quest"));
  });
});
