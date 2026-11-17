import { describe, expect, it } from "vitest";
import { addDays, weekdayOf } from "@/engine/calendar";
import { PROGRAM_DAYS } from "@/engine/constants";
import { cycleSummary, questHistory } from "@/engine/insight";
import {
  carriedGoal,
  continuingQuests,
  type NextCycleInput,
  nextCycle,
  phaseScreenDue,
  questsForDay,
  rescueStartsOn,
  reviewWeek,
  sessionAt,
  shiftWeekDays,
} from "@/engine/progression";
import type { CompletionRecord, LocalDate, PlanGoal, ProgramQuest, QuestId, WeekItem } from "@/engine/types";
import {
  plannerInputBuilder,
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder({ streakContract: 14 });
const LAST_WEEK = 10;
/** Day 67 of the finished program: a Thursday, three weekdays after the old Monday start. */
const NEXT_START = addDays(PROGRAM.startDate, PROGRAM_DAYS);

function day(dayNumber: number): LocalDate {
  return addDays(PROGRAM.startDate, dayNumber - 1);
}

const PUSH_UPS_WEEK_10: WeekItem = weekItemBuilder("push_ups", {
  goal: 20,
  frequency: 3,
  days: [0, 3, 5],
  rampSteps: 5,
});
const WATER_WEEK_10: WeekItem = weekItemBuilder("water", { goal: 2.5, rampSteps: 8 });

function input(overrides: Partial<NextCycleInput> = {}): NextCycleInput {
  return {
    program: PROGRAM,
    weeks: [
      weekPlanBuilder(1, [weekItemBuilder("push_ups"), weekItemBuilder("water")]),
      weekPlanBuilder(LAST_WEEK, [PUSH_UPS_WEEK_10, WATER_WEEK_10]),
    ],
    quests: [programQuestBuilder("push_ups"), programQuestBuilder("water")],
    startDate: NEXT_START,
    ...overrides,
  };
}

function everyDay(questId: QuestId, from: LocalDate, days: number): CompletionRecord[] {
  return Array.from({ length: days }, (_, offset) => ({
    questId,
    date: addDays(from, offset),
    minimal: false,
  }));
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

describe("quests que seguem para o próximo ciclo (NC-R1)", () => {
  it("graduada, pausada, removida e de primeira semana não seguem", () => {
    const weeks = [
      weekPlanBuilder(LAST_WEEK, [
        weekItemBuilder("water"),
        weekItemBuilder("reading"),
        weekItemBuilder("meditate"),
        weekItemBuilder("journal"),
        weekItemBuilder("environment"),
      ]),
    ];
    const quests = [
      programQuestBuilder("water"),
      programQuestBuilder("reading", { status: "paused", statusSince: day(30) }),
      programQuestBuilder("meditate", { status: "removed", statusSince: day(30) }),
      programQuestBuilder("journal", { status: "graduated", statusSince: day(63) }),
      programQuestBuilder("environment", { status: "finished", statusSince: day(7) }),
    ];

    const next = nextCycle(input({ weeks, quests }));

    expect(next.quests.map((quest) => quest.questId)).toEqual(["water"]);
    expect(next.week.items.map((item) => item.questId)).toEqual(["water"]);
  });

  it("quest ativa fora da última semana em vigor não segue", () => {
    const weeks = [weekPlanBuilder(LAST_WEEK, [weekItemBuilder("water")])];
    const quests = [programQuestBuilder("water"), programQuestBuilder("reading")];

    expect(continuingQuests({ program: PROGRAM, weeks, quests }).map(({ quest }) => quest.questId)).toEqual([
      "water",
    ]);
  });

  it("segue a ordem do plano", () => {
    const weeks = [weekPlanBuilder(LAST_WEEK, [weekItemBuilder("water"), weekItemBuilder("push_ups")])];

    expect(nextCycle(input({ weeks })).quests.map((quest) => quest.questId)).toEqual(["push_ups", "water"]);
  });

  it("a lista do resumo do ciclo é a das quests do ciclo seguinte", () => {
    const state = input({
      quests: [
        programQuestBuilder("push_ups"),
        programQuestBuilder("water", { status: "graduated", statusSince: day(63) }),
      ],
    });
    const summary = cycleSummary({
      ...state,
      completions: [],
      today: NEXT_START,
      totalXp: 0,
      commitmentSigned: false,
    });

    expect(summary.inProgress.map((quest) => quest.questId)).toEqual(
      nextCycle(state).quests.map((quest) => quest.questId),
    );
  });

  it("sem quest em formação, o ciclo seguinte não tem quest nem item", () => {
    const quests = [
      programQuestBuilder("push_ups", { status: "graduated", statusSince: day(56) }),
      programQuestBuilder("water", { status: "graduated", statusSince: day(63) }),
    ];

    const next = nextCycle(input({ quests }));

    expect(next.quests).toEqual([]);
    expect(next.week.items).toEqual([]);
  });
});

describe("a quest que segue guarda a semana dela (NC-R2)", () => {
  it("mantém o início da semana 1 da quest e volta ativa, sem data de status e com origem no plano", () => {
    const quests = [
      programQuestBuilder("push_ups", { origin: "suggestion", startDate: day(29) }),
      programQuestBuilder("water", { origin: "swap", startDate: day(15) }),
    ];

    const next = nextCycle(input({ quests }));

    expect(
      next.quests.map(({ questId, startDate, status, statusSince, origin }) => ({
        questId,
        startDate,
        status,
        statusSince,
        origin,
      })),
    ).toEqual([
      { questId: "push_ups", startDate: day(29), status: "active", statusSince: null, origin: "plan" },
      { questId: "water", startDate: day(15), status: "active", statusSince: null, origin: "plan" },
    ]);
  });

  it("leva âncora e substituto, e nenhum campo de fora da quest", () => {
    const stored = {
      ...programQuestBuilder("push_ups", { anchor: "lunch", substitute: "guided_breathing" }),
      id: 7,
      programId: 1,
    } as ProgramQuest;

    const [quest] = nextCycle(input({ quests: [stored, programQuestBuilder("water")] })).quests;

    expect(quest).toEqual({
      questId: "push_ups",
      anchor: "lunch",
      goal: { kind: "amount", unit: "count", start: 20, target: 30 },
      substitute: "guided_breathing",
      startDate: PROGRAM.startDate,
      status: "active",
      statusSince: null,
      origin: "plan",
    });
  });

  it("no Dia 1 do ciclo novo, questsForDay pede a meta atingida, sem minimalPhase", () => {
    const next = nextCycle(input());

    const [pushUps] = questsForDay({
      program: next.program,
      weeks: [next.week],
      quests: next.quests,
      date: NEXT_START,
      energy: null,
    });

    expect(pushUps).toMatchObject({ questId: "push_ups", dayGoal: 20, weekGoal: 20, minimalPhase: false });
    expect(pushUps?.questWeek).toBeGreaterThan(LAST_WEEK);
  });

  it("a revisão da semana 1 avança a meta, porque a rampa da quest já está aberta", () => {
    const next = nextCycle(input());
    const review = (quests: readonly ProgramQuest[]) =>
      reviewWeek({
        planner: plannerInputBuilder(),
        program: next.program,
        week: next.week,
        quests,
        completions: [...everyDay("push_ups", NEXT_START, 7), ...everyDay("water", NEXT_START, 7)],
        notes: {},
        previous: {},
        sleepHours: null,
        sleepSource: null,
      }).nextWeek?.items.find((item) => item.questId === "push_ups");

    const carried = review(next.quests);
    const asNewQuest = review(next.quests.map((quest) => ({ ...quest, startDate: NEXT_START })));

    expect(carried).toMatchObject({ rampSteps: 1 });
    expect(carried?.goal).toBeGreaterThan(20);
    expect(asNewQuest).toMatchObject({ rampSteps: 0, goal: 20 });
  });

  it("o histórico da quest que segue começa na semana 1 do ciclo novo", () => {
    const next = nextCycle(input());
    const history = questHistory({
      program: next.program,
      weeks: [next.week],
      quests: next.quests,
      completions: everyDay("push_ups", NEXT_START, 7),
      today: addDays(NEXT_START, 7),
      questId: "push_ups",
    });

    expect(history.weeks.map((week) => week.weekNumber)).toEqual([1, 2]);
    expect(history.weeks[0]).toMatchObject({ goal: 20, minimalPhase: false });
  });
});

describe("a meta parte da atingida (NC-R3)", () => {
  const cases: { name: string; goal: PlanGoal; reached: number | null; expected: PlanGoal }[] = [
    {
      name: "quantidade",
      goal: { kind: "amount", unit: "count", start: 10, target: 30 },
      reached: 20,
      expected: { kind: "amount", unit: "count", start: 20, target: 30 },
    },
    {
      name: "passos",
      goal: { kind: "steps", start: 6000, target: 10000 },
      reached: 7500,
      expected: { kind: "steps", start: 7500, target: 10000 },
    },
    {
      name: "hora de acordar",
      goal: { kind: "wake_time", start: 570, target: 480 },
      reached: 510,
      expected: { kind: "wake_time", start: 510, target: 480 },
    },
    {
      name: "hora de deitar, passando da meia-noite",
      goal: { kind: "bedtime", start: 90, target: 1380 },
      reached: 1410,
      expected: { kind: "bedtime", start: 1410, target: 1380 },
    },
    { name: "sim/não", goal: { kind: "yes_no" }, reached: null, expected: { kind: "yes_no" } },
    {
      name: "linhas para páginas, sem conversão",
      goal: { kind: "amount", unit: "lines", start: 3, target: 1, targetUnit: "pages" },
      reached: 3,
      expected: { kind: "amount", unit: "lines", start: 3, target: 1, targetUnit: "pages" },
    },
    {
      name: "meta já no alvo",
      goal: { kind: "amount", unit: "liters", start: 2, target: 2.5 },
      reached: 2.5,
      expected: { kind: "amount", unit: "liters", start: 2.5, target: 2.5 },
    },
  ];

  for (const { name, goal, reached, expected } of cases) {
    it(`${name}: o alvo não muda`, () => {
      expect(carriedGoal(goal, weekItemBuilder("push_ups", { goal: reached }))).toEqual(expected);
    });
  }

  it("MT-R18: esteira em 30 min a 5,4 km/h começa o ciclo 2 nessa sessão com o mesmo alvo", () => {
    const goal: PlanGoal = {
      kind: "session",
      start: { minutes: 15, speedKmh: 4.5 },
      target: { minutes: 30, speedKmh: 6.5 },
    };
    const treadmill = programQuestBuilder("treadmill", { goal });
    const lastWeek = weekItemBuilder("treadmill", { goal: 30, frequency: 3, days: [0, 2, 4], rampSteps: 6 });
    const next = nextCycle(
      input({
        weeks: [weekPlanBuilder(LAST_WEEK, [lastWeek])],
        quests: [treadmill],
      }),
    );
    const carried = next.quests[0]?.goal;

    expect(carried).toEqual({
      kind: "session",
      start: { minutes: 30, speedKmh: 5.4 },
      target: { minutes: 30, speedKmh: 6.5 },
    });
    expect(next.week.items[0]).toMatchObject({ goal: 30, rampSteps: 0 });
    if (carried?.kind !== "session") throw new Error("expected a session goal");
    expect(sessionAt(carried, 0)).toEqual({ minutes: 30, speedKmh: 5.4 });
  });

  it("a semana 1 pede a meta atingida e a rampa recomeça do zero", () => {
    const next = nextCycle(input());

    expect(next.quests.map((quest) => quest.goal)).toEqual([
      { kind: "amount", unit: "count", start: 20, target: 30 },
      { kind: "amount", unit: "liters", start: 2.5, target: 2.5 },
    ]);
    expect(next.week.items.map(({ goal, rampSteps }) => ({ goal, rampSteps }))).toEqual([
      { goal: 20, rampSteps: 0 },
      { goal: 2.5, rampSteps: 0 },
    ]);
  });
});

describe("frequência e dias da semana (NC-R4)", () => {
  it("desloca os dias pelo dia da semana do novo início", () => {
    expect(shiftWeekDays([0, 3, 5], 0)).toEqual([0, 3, 5]);
    expect(shiftWeekDays([0, 3, 5], 3)).toEqual([0, 2, 4]);
    expect(shiftWeekDays([0, 3, 5], 6)).toEqual([1, 4, 6]);
  });

  for (const gap of [PROGRAM_DAYS, PROGRAM_DAYS + 3, PROGRAM_DAYS + 4]) {
    it(`cada quest cai nos mesmos dias da semana, começando ${gap - PROGRAM_DAYS} dia(s) depois do Dia 67`, () => {
      const startDate = addDays(PROGRAM.startDate, gap);
      const next = nextCycle(input({ startDate }));
      const weekdays = (start: LocalDate, days: readonly number[]) =>
        days.map((offset) => weekdayOf(addDays(start, offset))).sort();

      const [pushUps] = next.week.items;

      expect(pushUps?.frequency).toBe(3);
      expect(weekdays(startDate, pushUps?.days ?? [])).toEqual(
        weekdays(PROGRAM.startDate, PUSH_UPS_WEEK_10.days),
      );
    });
  }

  it("quest de dias úteis continua em dias úteis", () => {
    const weekdaysItem = weekItemBuilder("focus_block", { goal: 2, frequency: 5, days: [0, 1, 2, 3, 4] });
    const next = nextCycle(
      input({
        weeks: [weekPlanBuilder(LAST_WEEK, [weekdaysItem])],
        quests: [programQuestBuilder("focus_block")],
      }),
    );

    const days = next.week.items[0]?.days ?? [];

    expect(days.map((offset) => weekdayOf(addDays(NEXT_START, offset))).sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("acordar mantém os dias da semana, mesmo caindo no Dia 1", () => {
    const wakeItem = weekItemBuilder("wake_on_time", { goal: 510, frequency: 6, days: [1, 2, 3, 4, 5, 6] });
    const next = nextCycle(
      input({
        weeks: [weekPlanBuilder(LAST_WEEK, [wakeItem])],
        quests: [programQuestBuilder("wake_on_time")],
      }),
    );

    expect(next.week.items[0]).toMatchObject({ frequency: 6, days: [0, 1, 2, 3, 5, 6] });
  });
});

describe("datas do ciclo seguinte (NC-R5)", () => {
  it("o Dia 1 é a data recebida e o Dia 66 vem 65 dias depois", () => {
    const next = nextCycle(input());

    expect(next.program).toMatchObject({ startDate: NEXT_START, endDate: addDays(NEXT_START, 65) });
    expect(next.week).toMatchObject({ weekNumber: 1, startDate: NEXT_START });
  });

  it("começar no Dia 66 do ciclo anterior lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => nextCycle(input({ startDate: PROGRAM.endDate })))).toMatchObject({
      code: "INVALID_PROGRESS_INPUT",
      details: { field: "date" },
    });
  });

  it("data fora do formato lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => nextCycle(input({ startDate: "14/01/2027" })))).toMatchObject({
      code: "INVALID_PROGRESS_INPUT",
      details: { field: "date" },
    });
  });
});

describe("o que zera e o que continua (NC-R6, NC-R7, NC-R8)", () => {
  it("o contrato zera e o nível de dose continua", () => {
    expect(nextCycle(input({ program: { ...PROGRAM, doseLevel: 3 } })).program).toMatchObject({
      doseLevel: 3,
      streakContract: null,
    });
  });

  it("o ciclo novo tem só as quests que seguem, sem quest nova", () => {
    const next = nextCycle(input());

    expect(next.quests).toHaveLength(2);
    expect(next.week.items).toHaveLength(2);
  });

  it("semana 10 que voltou um passo na revisão: a semana 1 repete a meta e a frequência da semana 10", () => {
    const stepBack = weekItemBuilder("push_ups", { goal: 17, frequency: 2, days: [0, 3], rampSteps: 4 });
    const weeks = [
      weekPlanBuilder(9, [
        weekItemBuilder("push_ups", { goal: 20, frequency: 3, days: [0, 3, 5], rampSteps: 5 }),
      ]),
      weekPlanBuilder(LAST_WEEK, [stepBack]),
    ];

    const next = nextCycle(input({ weeks, quests: [programQuestBuilder("push_ups")] }));

    expect(next.week.items).toEqual([
      { questId: "push_ups", goal: 17, frequency: 2, days: [0, 4], flexible: false, rampSteps: 0 },
    ]);
  });

  it("sem revisão da semana 10, segue a última semana gravada", () => {
    const weeks = [weekPlanBuilder(9, [PUSH_UPS_WEEK_10])];

    expect(nextCycle(input({ weeks, quests: [programQuestBuilder("push_ups")] })).week.items[0]?.goal).toBe(
      20,
    );
  });

  it("a mesma entrada dá o mesmo ciclo", () => {
    expect(nextCycle(input())).toEqual(nextCycle(input()));
  });
});

describe("o ciclo novo recomeça o resgate e as fases", () => {
  function rescueOn(questId: QuestId, date: LocalDate, completions: readonly CompletionRecord[] = []) {
    const next = nextCycle(input());
    const quest = next.quests.find((candidate) => candidate.questId === questId);
    if (!quest) throw new Error(`missing ${questId}`);
    return rescueStartsOn(
      { program: next.program, weeks: [next.week], quests: next.quests },
      completions,
      quest,
      date,
    );
  }

  it("as faltas do fim do ciclo anterior não põem a quest que segue em resgate no Dia 1", () => {
    expect(rescueOn("push_ups", NEXT_START)).toBe(false);
    expect(rescueOn("water", NEXT_START)).toBe(false);
  });

  it("duas faltas seguidas no ciclo novo põem a quest que segue em resgate", () => {
    expect(rescueOn("push_ups", addDays(NEXT_START, 1))).toBe(false);
    expect(rescueOn("water", addDays(NEXT_START, 1))).toBe(false);
    expect(rescueOn("push_ups", addDays(NEXT_START, 3))).toBe(true);
    expect(rescueOn("push_ups", addDays(NEXT_START, 3), everyDay("push_ups", NEXT_START, 3))).toBe(false);
  });

  it("o Dia 1 do ciclo novo não abre tela de fase e a construção abre no Dia 22", () => {
    const { program } = nextCycle(input());
    const due = (today: LocalDate) => phaseScreenDue({ program, today, shown: null, reviewPending: false });

    expect(due(NEXT_START)).toBeNull();
    expect(due(addDays(NEXT_START, 20))).toBeNull();
    expect(due(addDays(NEXT_START, 21))).toBe("building");
  });
});

describe("ciclo seguinte com os dias da S12", () => {
  it("WA-R11: com seg, qua e sex, o próximo ciclo começando numa quinta mantém seg, qua e sex", () => {
    const monWedFri = weekItemBuilder("push_ups", { goal: 20, frequency: 3, days: [0, 2, 4], rampSteps: 5 });
    const next = nextCycle(
      input({
        weeks: [weekPlanBuilder(LAST_WEEK, [monWedFri])],
        quests: [programQuestBuilder("push_ups")],
      }),
    );
    const days = next.week.items[0]?.days ?? [];

    expect(weekdayOf(NEXT_START)).toBe(4);
    expect(days.map((offset) => weekdayOf(addDays(NEXT_START, offset))).sort()).toEqual([1, 3, 5]);
    expect(next.week.items[0]?.frequency).toBe(3);
  });
});
