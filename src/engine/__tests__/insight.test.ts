import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import {
  attributeInsight,
  completionHistory,
  formedHabits,
  type InsightInput,
  questCalendar,
} from "@/engine/insight";
import type {
  AttributeScores,
  CompletionRecord,
  LocalDate,
  ProgramQuest,
  QuestId,
  WeekPlan,
} from "@/engine/types";
import { projectDay66Attributes } from "@/engine/xp";
import {
  profileBuilder,
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;
const DAY1: AttributeScores = profileBuilder().day1Attributes;

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function daysRange(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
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

const WATER_DAILY: WeekPlan = weekPlanBuilder(1, [weekItemBuilder("water")]);

function input(overrides: Partial<InsightInput> = {}): InsightInput {
  return {
    program: PROGRAM,
    weeks: [WATER_DAILY],
    quests: [programQuestBuilder("water")],
    completions: [],
    today: day(1),
    ...overrides,
  };
}

describe("taxa por semana (R173)", () => {
  it("conta só os dias antes de hoje", () => {
    const history = completionHistory(input({ completions: doneOn("water", [1, 2, 3, 4]), today: day(4) }));

    expect(history.weeks).toEqual([{ weekNumber: 1, done: 3, scheduled: 3, percent: 100, inProgress: true }]);
  });

  it("Dia 1 não tem semana", () => {
    const history = completionHistory(input({ completions: doneOn("water", [1]), today: day(1) }));

    expect(history.weeks).toEqual([]);
    expect(history.pillars.every((pillar) => pillar.scheduled === 0 && pillar.percent === null)).toBe(true);
  });

  it("semana pulada usa o plano em vigor", () => {
    const history = completionHistory(
      input({ completions: doneOn("water", daysRange(1, 7)), today: day(16) }),
    );

    expect(history.weeks).toEqual([
      { weekNumber: 1, done: 7, scheduled: 7, percent: 100, inProgress: false },
      { weekNumber: 2, done: 0, scheduled: 7, percent: 0, inProgress: false },
      { weekNumber: 3, done: 0, scheduled: 1, percent: 0, inProgress: true },
    ]);
  });

  it("semana revisada passa a usar o próprio plano", () => {
    const week2 = weekPlanBuilder(2, [weekItemBuilder("water", { frequency: 3, days: [0, 2, 4] })]);
    const history = completionHistory(input({ weeks: [WATER_DAILY, week2], today: day(15) }));

    expect(history.weeks.map((week) => week.scheduled)).toEqual([7, 3]);
  });

  it("quest pausada deixa de contar depois de status_since", () => {
    const history = completionHistory(
      input({
        weeks: [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("reading")])],
        quests: [
          programQuestBuilder("water"),
          programQuestBuilder("reading", { status: "paused", statusSince: day(3) }),
        ],
        today: day(8),
      }),
    );

    expect(history.weeks[0]?.scheduled).toBe(7 + 3);
  });

  it("pulada conta como não feita", () => {
    const history = completionHistory(input({ completions: doneOn("water", [1, 3]), today: day(4) }));

    expect(history.weeks[0]).toMatchObject({ done: 2, scheduled: 3, percent: 66 });
  });

  it("quest flexível conta só os dias sugeridos", () => {
    const flexible = weekPlanBuilder(1, [
      weekItemBuilder("push_ups", { frequency: 2, days: [0, 3], flexible: true }),
    ]);
    const history = completionHistory(
      input({
        weeks: [flexible],
        quests: [programQuestBuilder("push_ups")],
        completions: doneOn("push_ups", [1, 2]),
        today: day(8),
      }),
    );

    expect(history.weeks[0]).toMatchObject({ done: 1, scheduled: 2, percent: 50 });
  });

  it("semana toda feita é 100% e semana sem conclusão é 0%", () => {
    const history = completionHistory(
      input({ completions: doneOn("water", daysRange(1, 7)), today: day(15) }),
    );

    expect(history.weeks.map((week) => week.percent)).toEqual([100, 0]);
  });

  it("Dia 67 fecha as 10 semanas sem em andamento", () => {
    const history = completionHistory(input({ today: day(67) }));

    expect(history.weeks).toHaveLength(10);
    expect(history.weeks.some((week) => week.inProgress)).toBe(false);
    expect(history.weeks[9]).toMatchObject({ weekNumber: 10, scheduled: 3 });
  });

  it("no Dia 66 a semana 10 fica em andamento com os dias 64 e 65", () => {
    const history = completionHistory(input({ today: day(66) }));

    expect(history.weeks).toHaveLength(10);
    expect(history.weeks.slice(0, 9).some((week) => week.inProgress)).toBe(false);
    expect(history.weeks[9]).toMatchObject({ weekNumber: 10, scheduled: 2, inProgress: true });
  });

  it("quest graduada deixa de contar nas semanas depois de status_since", () => {
    const history = completionHistory(
      input({
        weeks: [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("reading")])],
        quests: [
          programQuestBuilder("water", { status: "graduated", statusSince: day(14) }),
          programQuestBuilder("reading"),
        ],
        today: day(22),
      }),
    );

    expect(history.weeks.map((week) => week.scheduled)).toEqual([14, 14, 7]);
  });

  it("depois do Dia 66 nenhum dia fora do programa entra", () => {
    const history = completionHistory(input({ today: day(90) }));

    expect(history.weeks.reduce((total, week) => total + week.scheduled, 0)).toBe(66);
  });
});

describe("taxa por pilar (R174)", () => {
  const mixed = () =>
    input({
      weeks: [
        weekPlanBuilder(1, [
          weekItemBuilder("water"),
          weekItemBuilder("reading"),
          weekItemBuilder("push_ups", { frequency: 2, days: [0, 3] }),
        ]),
      ],
      quests: [programQuestBuilder("water"), programQuestBuilder("reading"), programQuestBuilder("push_ups")],
      completions: [...doneOn("water", [1, 2]), ...doneOn("reading", [1]), ...doneOn("push_ups", [1, 4])],
      today: day(8),
    });

  it("agrupa pelo pilar do catálogo", () => {
    const { pillars } = completionHistory(mixed());

    expect(pillars.find((pillar) => pillar.pillar === "fuel")).toMatchObject({ done: 2, scheduled: 7 });
    expect(pillars.find((pillar) => pillar.pillar === "drive")).toMatchObject({ done: 1, scheduled: 7 });
    expect(pillars.find((pillar) => pillar.pillar === "body")).toMatchObject({
      done: 2,
      scheduled: 2,
      percent: 100,
    });
  });

  it("os 7 pilares aparecem na ordem de PILLARS e pilar sem quest fica nulo", () => {
    const { pillars } = completionHistory(mixed());

    expect(pillars.map((pillar) => pillar.pillar)).toEqual([
      "body",
      "mind",
      "rest",
      "fuel",
      "drive",
      "connection",
      "purpose",
    ]);
    expect(pillars.find((pillar) => pillar.pillar === "mind")).toEqual({
      pillar: "mind",
      done: 0,
      scheduled: 0,
      percent: null,
    });
  });

  it("a soma dos pilares é igual à soma das semanas", () => {
    const history = completionHistory({ ...mixed(), today: day(30) });
    const sum = (rates: readonly { done: number; scheduled: number }[]) =>
      rates.reduce(
        (total, rate) => ({ done: total.done + rate.done, scheduled: total.scheduled + rate.scheduled }),
        {
          done: 0,
          scheduled: 0,
        },
      );

    expect(sum(history.pillars)).toEqual(sum(history.weeks));
  });
});

describe("porcentagem da taxa (R175)", () => {
  it("39 de 49 mostra 79", () => {
    const history = completionHistory(
      input({ completions: doneOn("water", daysRange(1, 39)), today: day(50) }),
    );
    const fuel = history.pillars.find((pillar) => pillar.pillar === "fuel");

    expect(fuel).toMatchObject({ done: 39, scheduled: 49, percent: 79 });
  });
});

describe("atributos de hoje (R176)", () => {
  it("atributos de hoje somam as conclusões do programa", () => {
    const insight = attributeInsight({
      ...input({
        weeks: [weekPlanBuilder(1, [weekItemBuilder("reading")])],
        quests: [programQuestBuilder("reading")],
        completions: [...doneOn("reading", [1, 2]), ...doneOn("reading", [3], true)],
        today: day(4),
      }),
      day1: DAY1,
    });

    expect(insight.day1).toEqual(DAY1);
    expect(insight.current).toEqual({ ...DAY1, WIS: DAY1.WIS + 3, FOC: DAY1.FOC + 3 });
  });
});

describe("projeção do Dia 66 no Insight (R177)", () => {
  const week2 = weekPlanBuilder(2, [weekItemBuilder("water"), weekItemBuilder("reading")]);
  const twoWeeks = (today: LocalDate) =>
    input({
      weeks: [WATER_DAILY, week2],
      quests: [programQuestBuilder("water"), programQuestBuilder("reading", { startDate: day(8) })],
      today,
    });

  it("projeção usa a semana em vigor hoje", () => {
    const insight = attributeInsight({ ...twoWeeks(day(8)), day1: DAY1 });
    const remaining = 66 - 8 + 1;

    expect(insight.projection).toEqual({
      CON: DAY1.CON + remaining,
      STR: DAY1.STR + remaining,
      WIS: DAY1.WIS + remaining,
      FOC: DAY1.FOC + remaining,
      DIS: DAY1.DIS,
    });
  });

  it("semana sem revisão projeta o plano da última semana gravada", () => {
    const state = twoWeeks(day(20));
    const insight = attributeInsight({ ...state, day1: DAY1 });

    expect(insight.projection).toEqual(
      projectDay66Attributes({ ...state, day1: DAY1, week: week2, fromDate: day(20) }),
    );
  });

  it("no Dia 66 a projeção soma só o que falta hoje", () => {
    const pending = attributeInsight({ ...input({ today: day(66) }), day1: DAY1 });
    const done = attributeInsight({
      ...input({ today: day(66), completions: doneOn("water", [66]) }),
      day1: DAY1,
    });

    expect(pending.projection).toEqual({ ...DAY1, CON: DAY1.CON + 1, STR: DAY1.STR + 1 });
    expect(done.projection).toEqual(done.current);
  });

  it("antes do Dia 1 o Insight projeta o Dia 66 pela semana 1", () => {
    const insight = attributeInsight({ ...input({ today: addDays(START, -3) }), day1: DAY1 });

    expect(insight.current).toEqual(DAY1);
    expect(insight.projection).toEqual({ ...DAY1, CON: DAY1.CON + 66, STR: DAY1.STR + 66 });
  });

  it("depois do Dia 66 não há projeção", () => {
    const insight = attributeInsight({
      ...input({ today: day(67), completions: doneOn("water", [1, 2]) }),
      day1: DAY1,
    });

    expect(insight.projection).toBeNull();
    expect(insight.current).toEqual({ ...DAY1, CON: DAY1.CON + 2, STR: DAY1.STR + 2 });
  });
});

describe("calendário da quest (R178)", () => {
  const alternate = () =>
    input({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("water", { frequency: 3, days: [0, 2, 4] })])],
      completions: doneOn("water", [1]),
      today: day(5),
    });

  it("feita, não feita, hoje, futuro e sem a quest", () => {
    const calendar = questCalendar({ ...alternate(), questId: "water" });

    expect(calendar.weeks[0]?.days.map((entry) => entry.status)).toEqual([
      "done",
      "off",
      "missed",
      "off",
      "today",
      "future",
      "future",
    ]);
    expect(calendar.weeks[0]).toMatchObject({ weekNumber: 1, done: 1, missed: 1 });
    expect(calendar).toMatchObject({ questId: "water", done: 1, missed: 1 });
  });

  it("a versão mínima conta como feita", () => {
    const calendar = questCalendar({
      ...input({ completions: doneOn("water", [1], true), today: day(2) }),
      questId: "water",
    });

    expect(calendar.weeks[0]?.days[0]?.status).toBe("done");
  });

  it("quest graduada fica sem a quest depois de status_since", () => {
    const calendar = questCalendar({
      ...input({
        quests: [programQuestBuilder("water", { status: "graduated", statusSince: day(14) })],
        completions: doneOn("water", daysRange(1, 14)),
        today: day(20),
      }),
      questId: "water",
    });

    expect(calendar.weeks[1]?.days.every((entry) => entry.status === "done")).toBe(true);
    expect(calendar.weeks[2]?.days.slice(0, 6).every((entry) => entry.status === "off")).toBe(true);
    expect(calendar.missed).toBe(0);
  });

  it("quest graduada fica sem a quest também nos dias futuros", () => {
    const calendar = questCalendar({
      ...input({
        quests: [programQuestBuilder("water", { status: "graduated", statusSince: day(14) })],
        completions: doneOn("water", daysRange(1, 14)),
        today: day(20),
      }),
      questId: "water",
    });
    const after = calendar.weeks
      .flatMap((week) => week.days)
      .filter((entry) => entry.dayNumber > 14)
      .map((entry) => entry.status);

    expect(after).toEqual(Array(66 - 14).fill("off"));
  });

  it("dia com conclusão depois da graduação continua feito", () => {
    const calendar = questCalendar({
      ...input({
        quests: [programQuestBuilder("water", { status: "graduated", statusSince: day(14) })],
        completions: doneOn("water", [15, 16]),
        today: day(22),
      }),
      questId: "water",
    });
    const statuses = calendar.weeks.flatMap((week) => week.days.map((entry) => entry.status));

    expect(statuses.slice(14, 16)).toEqual(["done", "done"]);
    expect(statuses.slice(16).every((entry) => entry === "off")).toBe(true);
    expect(statuses.includes("today") || statuses.includes("future")).toBe(false);
  });

  it("quest pausada ou removida não mostra dias futuros", () => {
    for (const status of ["paused", "removed"] as const) {
      const calendar = questCalendar({
        ...input({
          quests: [programQuestBuilder("water", { status, statusSince: day(10) })],
          today: day(12),
        }),
        questId: "water",
      });
      const statuses = calendar.weeks.flatMap((week) => week.days.map((entry) => entry.status));

      expect(statuses.slice(0, 10)).toEqual(Array(10).fill("missed"));
      expect(statuses.slice(10).every((entry) => entry === "off")).toBe(true);
    }
  });

  it("quest ativa continua com dias futuros", () => {
    const calendar = questCalendar({ ...input({ today: day(12) }), questId: "water" });
    const statuses = calendar.weeks.flatMap((week) => week.days.map((entry) => entry.status));

    expect(statuses.slice(12).every((entry) => entry === "future")).toBe(true);
  });

  it("quest de sugestão começa sem a quest antes do startDate", () => {
    const week4 = weekPlanBuilder(4, [weekItemBuilder("water"), weekItemBuilder("reading")]);
    const calendar = questCalendar({
      ...input({
        weeks: [WATER_DAILY, week4],
        quests: [
          programQuestBuilder("water"),
          programQuestBuilder("reading", { startDate: day(22), origin: "suggestion" }),
        ],
        today: day(24),
      }),
      questId: "reading",
    });

    expect(calendar.weeks.slice(0, 3).flatMap((week) => week.days.map((entry) => entry.status))).toEqual(
      Array(21).fill("off"),
    );
    expect(calendar.weeks[3]?.days.slice(0, 3).map((entry) => entry.status)).toEqual([
      "missed",
      "missed",
      "today",
    ]);
  });

  it("a semana 10 tem 3 dias", () => {
    const calendar = questCalendar({ ...input({ today: day(30) }), questId: "water" });

    expect(calendar.weeks).toHaveLength(10);
    expect(calendar.weeks[9]?.days.map((entry) => entry.dayNumber)).toEqual([64, 65, 66]);
    expect(calendar.weeks[9]?.days.at(-1)?.date).toBe(PROGRAM.endDate);
  });

  it("no Dia 66 a última célula é hoje e nenhuma é futuro", () => {
    const calendar = questCalendar({ ...input({ today: day(66) }), questId: "water" });
    const statuses = calendar.weeks.flatMap((week) => week.days.map((entry) => entry.status));

    expect(statuses.at(-1)).toBe("today");
    expect(statuses.includes("future")).toBe(false);
    expect(calendar.missed).toBe(65);
  });

  it("no Dia 67 nenhuma célula é hoje nem futuro", () => {
    const calendar = questCalendar({ ...input({ today: day(67) }), questId: "water" });
    const statuses = calendar.weeks.flatMap((week) => week.days.map((entry) => entry.status));

    expect(statuses.every((status) => status === "missed")).toBe(true);
    expect(calendar.missed).toBe(66);
  });

  it("quest fora do programa lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => questCalendar({ ...input(), questId: "reading" }))).toMatchObject(invalid("quest"));
  });
});

describe("hábitos formados (R179)", () => {
  it("lista só as graduadas, pela data e pela ordem do plano", () => {
    const quests: ProgramQuest[] = [
      programQuestBuilder("reading", { status: "graduated", statusSince: day(21) }),
      programQuestBuilder("water"),
      programQuestBuilder("journal", { status: "graduated", statusSince: day(14) }),
      programQuestBuilder("meditate", { status: "paused", statusSince: day(7) }),
      programQuestBuilder("gratitude", { status: "graduated", statusSince: day(14) }),
    ];

    expect(formedHabits(quests)).toEqual([
      { questId: "journal", graduatedOn: day(14) },
      { questId: "gratitude", graduatedOn: day(14) },
      { questId: "reading", graduatedOn: day(21) },
    ]);
  });

  it("sem graduada a lista fica vazia", () => {
    expect(formedHabits([programQuestBuilder("water")])).toEqual([]);
  });

  it("formados de todos os ciclos, sem repetir quest e com a graduação mais recente (NC-R9)", () => {
    const firstCycle: ProgramQuest[] = [
      programQuestBuilder("reading", { status: "graduated", statusSince: day(35) }),
      programQuestBuilder("journal", { status: "graduated", statusSince: day(49) }),
      programQuestBuilder("water"),
    ];
    const secondCycle: ProgramQuest[] = [
      programQuestBuilder("water", { status: "graduated", statusSince: day(80) }),
      programQuestBuilder("reading", { status: "graduated", statusSince: day(94) }),
    ];

    expect(formedHabits([...firstCycle, ...secondCycle])).toEqual([
      { questId: "journal", graduatedOn: day(49) },
      { questId: "water", graduatedOn: day(80) },
      { questId: "reading", graduatedOn: day(94) },
    ]);
  });
});

describe("determinismo e entrada inválida do Insight", () => {
  it("o mesmo input gera as mesmas taxas, o mesmo calendário e os mesmos atributos", () => {
    const state = input({ completions: doneOn("water", [1, 3, 5]), today: day(9) });

    expect(completionHistory(state)).toEqual(completionHistory(state));
    expect(questCalendar({ ...state, questId: "water" })).toEqual(
      questCalendar({ ...state, questId: "water" }),
    );
    expect(attributeInsight({ ...state, day1: DAY1 })).toEqual(attributeInsight({ ...state, day1: DAY1 }));
  });

  it("recusa hoje inválido nas taxas, no calendário e nos atributos", () => {
    const state = input({ today: "2026-02-30" });

    expect(thrown(() => completionHistory(state))).toMatchObject(invalid("date"));
    expect(thrown(() => questCalendar({ ...state, questId: "water" }))).toMatchObject(invalid("date"));
    expect(thrown(() => attributeInsight({ ...state, day1: DAY1 }))).toMatchObject(invalid("date"));
  });

  it("recusa programa com fim antes do início", () => {
    const state = input({ program: { ...PROGRAM, endDate: day(-5) } });

    expect(thrown(() => completionHistory(state))).toMatchObject(invalid("date"));
  });
});
