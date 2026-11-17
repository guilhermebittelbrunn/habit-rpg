import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { MONTH_FIRST_WEEKDAY, RECENT_QUEST_DAYS } from "@/engine/constants";
import {
  calendarMonths,
  completionHistory,
  type QuestDetailInput,
  type QuestHistoryInput,
  questCalendar,
  questDetail,
  questHistory,
  questRate,
  recentQuestDays,
} from "@/engine/insight";
import { buildDayBoard } from "@/engine/progression";
import type { CompletionRecord, LocalDate, QuestId, WeekItem, WeekPlan } from "@/engine/types";
import { questStreak } from "@/engine/xp";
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

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

const invalid = (field: string) => ({ code: "INVALID_PROGRESS_INPUT", details: { field } });

const PUSH_UPS_3X: WeekItem = weekItemBuilder("push_ups", { goal: 10, frequency: 3, days: [0, 2, 4] });
const WATER: WeekItem = weekItemBuilder("water");

function plan(...items: WeekItem[]): WeekPlan[] {
  return [weekPlanBuilder(1, items)];
}

function detailInput(overrides: Partial<QuestDetailInput> = {}): QuestDetailInput {
  return {
    program: PROGRAM,
    weeks: plan(PUSH_UPS_3X, WATER),
    quests: [programQuestBuilder("push_ups"), programQuestBuilder("water")],
    questId: "push_ups",
    date: day(1),
    today: day(1),
    energy: null,
    completions: [],
    skips: [],
    priorCompletions: 0,
    ...overrides,
  };
}

function historyInput(overrides: Partial<QuestHistoryInput> = {}): QuestHistoryInput {
  return {
    program: PROGRAM,
    weeks: plan(WATER),
    quests: [programQuestBuilder("water")],
    questId: "water",
    completions: [],
    today: day(1),
    ...overrides,
  };
}

describe("quest do dia (R211)", () => {
  it("é a mesma quest do quadro do dia", () => {
    const input = detailInput({ completions: doneOn("water", [1]) });
    const board = buildDayBoard(input);
    const fromBoard = board.todo
      .flatMap((group) => group.quests)
      .find((quest) => quest.questId === "push_ups");

    const detail = questDetail(input);

    expect(detail.day).toEqual(fromBoard);
    expect(detail.access).toBe(board.access);
    expect(detail.day).toMatchObject({ dayGoal: 1, minimalPhase: true, status: "todo", streak: 0 });
  });

  it("fica nulo num dia sem a quest de uma quest de 3× por semana", () => {
    const detail = questDetail(detailInput({ date: day(2), today: day(2) }));

    expect(detail.day).toBeNull();
    expect(detail.xp).toBeNull();
    expect(detail.access).toBe("today");
  });

  it("fica nulo fora do programa", () => {
    const detail = questDetail(detailInput({ date: day(0), today: day(1) }));

    expect(detail.day).toBeNull();
    expect(detail.access).toBe("outside");
    expect(detail.week).toBeNull();
  });

  it("quest pulada traz o motivo", () => {
    const detail = questDetail(
      detailInput({ skips: [{ questId: "push_ups", date: day(1), reason: "no_time" }] }),
    );

    expect(detail.day).toMatchObject({ status: "skipped", skipReason: "no_time" });
  });

  it("quest feita na versão mínima traz doneMinimal", () => {
    const detail = questDetail(
      detailInput({ date: day(22), today: day(22), completions: doneOn("push_ups", [22], true) }),
    );

    expect(detail.day).toMatchObject({ status: "done", doneMinimal: true });
  });

  it("dia só leitura e amanhã trazem o acesso do quadro", () => {
    expect(questDetail(detailInput({ date: day(1), today: day(5) })).access).toBe("past");
    expect(questDetail(detailInput({ date: day(3), today: day(1) })).access).toBe("future");
  });
});

describe("semana da quest (R212)", () => {
  it("conta feitas e agendadas da semana do dia", () => {
    const detail = questDetail(
      detailInput({ date: day(5), today: day(5), completions: doneOn("push_ups", [1, 3]) }),
    );

    expect(detail.week).toEqual({ weekNumber: 1, done: 2, scheduled: 3 });
  });

  it("quest flexível concluída num dia fora da agenda conta", () => {
    const flexible = { ...PUSH_UPS_3X, flexible: true };
    const detail = questDetail(
      detailInput({
        weeks: plan(flexible, WATER),
        date: day(2),
        today: day(2),
        completions: doneOn("push_ups", [2]),
      }),
    );

    expect(detail.week).toEqual({ weekNumber: 1, done: 1, scheduled: 3 });
  });

  it("semana 2 sem revisão usa o plano da semana 1 e diz semana 2", () => {
    const detail = questDetail(
      detailInput({ date: day(8), today: day(8), completions: doneOn("push_ups", [1, 8]) }),
    );

    expect(detail.week).toEqual({ weekNumber: 2, done: 1, scheduled: 3 });
  });

  it("fica nulo fora do programa", () => {
    expect(questDetail(detailInput({ date: day(67), today: day(67) })).week).toBeNull();
  });
});

describe("XP da quest no dia (R213)", () => {
  const xp = (overrides: Partial<QuestDetailInput>) => questDetail(detailInput(overrides)).xp;

  it("35 sem conclusão anterior, 25 depois de 21", () => {
    expect(xp({ priorCompletions: 0 })).toBe(35);
    expect(xp({ priorCompletions: 21 })).toBe(25);
  });

  it("17 no dia difícil fora da fase mínima", () => {
    expect(xp({ date: day(22), today: day(22), energy: "low" })).toBe(17);
  });

  it("35 no dia difícil dentro da fase mínima", () => {
    expect(xp({ date: day(1), today: day(1), energy: "low" })).toBe(35);
  });

  it("quest feita na versão mínima vale 17", () => {
    expect(xp({ date: day(22), today: day(22), completions: doneOn("push_ups", [22], true) })).toBe(17);
  });

  it("fica nulo sem a quest no dia", () => {
    expect(xp({ date: day(2), today: day(2) })).toBeNull();
  });
});

describe("últimos dias (R214)", () => {
  it(`traz ${RECENT_QUEST_DAYS} dias terminando no dia aberto`, () => {
    const detail = questDetail(detailInput({ date: day(10), today: day(10) }));

    expect(detail.recent).toHaveLength(RECENT_QUEST_DAYS);
    expect(detail.recent.map((entry) => entry.date)).toEqual([4, 5, 6, 7, 8, 9, 10].map(day));
  });

  it("no Dia 3 os quatro dias antes do Dia 1 ficam sem estado", () => {
    const detail = questDetail(detailInput({ date: day(3), today: day(3) }));

    expect(detail.recent.map((entry) => entry.status)).toEqual([
      null,
      null,
      null,
      null,
      "missed",
      "off",
      "today",
    ]);
  });

  it("quest de 3× por semana: sem a quest nos dias fora da agenda e falta no agendado sem conclusão", () => {
    const detail = questDetail(
      detailInput({ date: day(7), today: day(7), completions: doneOn("push_ups", [3]) }),
    );

    expect(detail.recent.map((entry) => entry.status)).toEqual([
      "missed",
      "off",
      "done",
      "off",
      "missed",
      "off",
      "off",
    ]);
    expect(detail.recentDone).toBe(1);
    expect(detail.recentMissed).toBe(2);
  });

  it("hoje fica como hoje", () => {
    const detail = questDetail(detailInput({ questId: "water", date: day(4), today: day(4) }));

    expect(detail.recent.at(-1)).toEqual({ date: day(4), status: "today" });
  });

  it("amanhã termina com futuro", () => {
    const detail = questDetail(detailInput({ questId: "water", date: day(5), today: day(4) }));

    expect(detail.recent.at(-1)).toEqual({ date: day(5), status: "future" });
    expect(detail.recent.at(-2)).toEqual({ date: day(4), status: "today" });
  });

  it("depois do Dia 66 os dias fora do programa ficam sem estado", () => {
    const calendar = questCalendar({ ...historyInput({ today: day(70) }), questId: "water" });
    const recent = recentQuestDays(calendar, PROGRAM, day(68));

    expect(recent.map((entry) => entry.status)).toEqual([
      "missed",
      "missed",
      "missed",
      "missed",
      "missed",
      null,
      null,
    ]);
  });
});

describe("meses do histórico (R215)", () => {
  const history = () => questHistory(historyInput({ today: day(5), completions: doneOn("water", [1, 3]) }));

  it("um mês por mês que o programa toca, em ordem", () => {
    expect(history().months.map((month) => month.month)).toEqual(["2026-11", "2026-12", "2027-01"]);
  });

  it("cada linha começa no domingo", () => {
    expect(MONTH_FIRST_WEEKDAY).toBe(0);
    expect(history().months.map((month) => month.firstRowStart)).toEqual([
      "2026-11-01",
      "2026-11-29",
      "2026-12-27",
    ]);
  });

  it("novembro começa no dia 1 sem vazio, e os dias 1 a 8 ficam sem a quest", () => {
    const [november] = history().months;

    expect(november?.weeks).toHaveLength(5);
    expect(november?.weeks[0]?.[0]).toEqual({ date: "2026-11-01", dayOfMonth: 1, status: "off" });
    const firstDays = november?.weeks.flat().filter((cell) => cell !== null && cell.dayOfMonth <= 8);
    expect(firstDays?.every((cell) => cell?.status === "off")).toBe(true);
  });

  it("dezembro começa com dois vazios e janeiro termina com vazios depois do dia 31", () => {
    const [, december, january] = history().months;

    expect(december?.weeks[0]?.slice(0, 3)).toEqual([
      null,
      null,
      { date: "2026-12-01", dayOfMonth: 1, status: "future" },
    ]);
    expect(january?.weeks).toHaveLength(6);
    expect(january?.weeks.at(-1)).toEqual([
      { date: "2027-01-31", dayOfMonth: 31, status: "off" },
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("os dias depois do Dia 66 ficam sem a quest", () => {
    const january = history().months[2];
    const after = january?.weeks.flat().filter((cell) => cell !== null && cell.date > PROGRAM.endDate);

    expect(after).toHaveLength(18);
    expect(after?.every((cell) => cell?.status === "off")).toBe(true);
  });

  it("cada dia do programa tem o estado do calendário da quest", () => {
    const { calendar, months } = history();
    const byDate = new Map(
      months
        .flatMap((month) => month.weeks.flat())
        .flatMap((cell) => (cell ? [[cell.date, cell.status]] : [])),
    );

    for (const day of calendar.weeks.flatMap((week) => week.days)) {
      expect(byDate.get(day.date)).toBe(day.status);
    }
    expect(calendarMonths(calendar, PROGRAM)).toEqual(months);
  });
});

describe("taxa da quest (R216)", () => {
  const rate = (overrides: Partial<QuestHistoryInput>) => questRate(historyInput(overrides));

  it("hoje não entra", () => {
    expect(rate({ completions: doneOn("water", [1, 2, 3, 4]), today: day(4) })).toEqual({
      done: 3,
      scheduled: 3,
      percent: 100,
    });
  });

  it("pulada conta como não feita, com a porcentagem arredondada para baixo", () => {
    expect(rate({ completions: doneOn("water", [1, 3]), today: day(4) })).toEqual({
      done: 2,
      scheduled: 3,
      percent: 66,
    });
  });

  it("no Dia 1 não há dia fechado", () => {
    expect(rate({ completions: doneOn("water", [1]), today: day(1) })).toEqual({
      done: 0,
      scheduled: 0,
      percent: null,
    });
  });

  it("quest de 3× por semana conta só os dias agendados", () => {
    expect(
      rate({
        weeks: plan(PUSH_UPS_3X),
        quests: [programQuestBuilder("push_ups")],
        questId: "push_ups",
        completions: doneOn("push_ups", [1, 2, 3]),
        today: day(8),
      }),
    ).toEqual({ done: 2, scheduled: 3, percent: 66 });
  });

  it("com uma quest só no plano, bate com a soma das semanas do Insight", () => {
    const state = historyInput({ completions: doneOn("water", [1, 2, 5, 9, 10, 11, 16]), today: day(18) });
    const weeks = completionHistory(state).weeks;
    const done = weeks.reduce((sum, week) => sum + week.done, 0);
    const scheduled = weeks.reduce((sum, week) => sum + week.scheduled, 0);

    expect(questRate(state)).toMatchObject({ done, scheduled });
    expect(questHistory(state).rate).toEqual(questRate(state));
  });
});

describe("metas por semana (R217)", () => {
  const weeks = (overrides: Partial<QuestHistoryInput>) =>
    questHistory(
      historyInput({
        weeks: plan(PUSH_UPS_3X),
        quests: [programQuestBuilder("push_ups")],
        questId: "push_ups",
        ...overrides,
      }),
    ).weeks;

  it("semanas 1 e 2, com a semana 2 em andamento", () => {
    expect(weeks({ today: day(10), completions: doneOn("push_ups", [1, 3, 8]) })).toEqual([
      {
        weekNumber: 1,
        goal: 10,
        frequency: 3,
        minimalPhase: true,
        session: null,
        done: 2,
        scheduled: 3,
        inProgress: false,
      },
      {
        weekNumber: 2,
        goal: 10,
        frequency: 3,
        minimalPhase: true,
        session: null,
        done: 1,
        scheduled: 3,
        inProgress: true,
      },
    ]);
  });

  it("no último dia da semana ela ainda está em andamento, e no dia seguinte já não", () => {
    expect(weeks({ today: day(7) }).map((week) => [week.weekNumber, week.inProgress])).toEqual([[1, true]]);
    expect(weeks({ today: day(8) }).map((week) => [week.weekNumber, week.inProgress])).toEqual([
      [1, false],
      [2, true],
    ]);
  });

  it("fase mínima nas semanas 1 a 3 da quest", () => {
    expect(weeks({ today: day(29) }).map((week) => [week.weekNumber, week.minimalPhase])).toEqual([
      [1, true],
      [2, true],
      [3, true],
      [4, false],
      [5, false],
    ]);
  });

  it("meta e frequência do plano em vigor em cada semana", () => {
    const week3 = weekPlanBuilder(3, [{ ...PUSH_UPS_3X, goal: 12, frequency: 4, days: [0, 2, 4, 6] }]);
    const result = weeks({ weeks: [...plan(PUSH_UPS_3X), week3], today: day(29) });

    expect(result.map((week) => [week.weekNumber, week.goal, week.frequency, week.scheduled])).toEqual([
      [1, 10, 3, 3],
      [2, 10, 3, 3],
      [3, 12, 4, 4],
      [4, 12, 4, 4],
      [5, 12, 4, 4],
    ]);
  });

  it("quest trocada que entra na semana 3 começa na semana 3", () => {
    const result = weeks({
      weeks: [weekPlanBuilder(1, [WATER]), weekPlanBuilder(3, [WATER, PUSH_UPS_3X])],
      quests: [
        programQuestBuilder("water"),
        programQuestBuilder("push_ups", { startDate: day(15), origin: "swap" }),
      ],
      today: day(22),
    });

    expect(result.map((week) => [week.weekNumber, week.minimalPhase])).toEqual([
      [3, true],
      [4, true],
    ]);
  });

  it("quest graduada para na semana do statusSince", () => {
    const result = weeks({
      quests: [programQuestBuilder("push_ups", { status: "graduated", statusSince: day(14) })],
      today: day(29),
    });

    expect(result.map((week) => week.weekNumber)).toEqual([1, 2]);
  });

  it("antes do Dia 1 fica vazio", () => {
    expect(weeks({ today: day(0) })).toEqual([]);
  });

  it("depois do Dia 66 vai até a semana 10, sem semana em andamento", () => {
    const result = weeks({ today: day(80) });

    expect(result).toHaveLength(10);
    expect(result.some((week) => week.inProgress)).toBe(false);
  });
});

describe("histórico da quest", () => {
  it("sequência e calendário iguais aos do motor", () => {
    const state = historyInput({ completions: doneOn("water", [1, 2, 3, 5, 6]), today: day(7) });
    const history = questHistory(state);

    expect(history.streak).toBe(questStreak(state));
    expect(history.calendar).toEqual(questCalendar(state));
    expect(history.questId).toBe("water");
  });
});

describe("determinismo e entrada inválida das telas da quest", () => {
  it("a mesma entrada gera a mesma saída", () => {
    const detail = detailInput({ date: day(5), today: day(5), completions: doneOn("push_ups", [1, 3]) });
    const history = historyInput({ completions: doneOn("water", [1, 3]), today: day(9) });

    expect(questDetail(detail)).toEqual(questDetail(detail));
    expect(questHistory(history)).toEqual(questHistory(history));
  });

  it("quest fora do programa lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => questDetail(detailInput({ questId: "reading" })))).toMatchObject(invalid("quest"));
    expect(thrown(() => questHistory(historyInput({ questId: "reading" })))).toMatchObject(invalid("quest"));
  });

  it("data inválida lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => questDetail(detailInput({ date: "2026-13-40" })))).toMatchObject(invalid("date"));
    expect(thrown(() => questHistory(historyInput({ today: "2026-02-30" })))).toMatchObject(invalid("date"));
  });
});

describe("registro da sessão na tela da quest", () => {
  const STILL = {
    kind: "session" as const,
    start: { minutes: 15, speedKmh: 4.5 },
    target: { minutes: 30, speedKmh: 6.5 },
  };
  const treadmill = (overrides: Partial<QuestDetailInput> = {}) =>
    detailInput({
      weeks: plan(weekItemBuilder("treadmill", { goal: 15, frequency: 3, days: [0, 2, 4] })),
      quests: [programQuestBuilder("treadmill", { goal: STILL })],
      questId: "treadmill",
      ...overrides,
    });

  it("questDetail devolve o registro da esteira com met", () => {
    const detail = questDetail(
      treadmill({
        sessions: [{ questId: "treadmill", date: day(1), entry: { kind: "distance", distanceKm: 0.75 } }],
      }),
    );

    expect(detail.day?.session).toEqual({ minutes: 10, speedKmh: 4.5 });
    expect(detail.sessionLog).toEqual({
      entry: { kind: "distance", distanceKm: 0.75 },
      distanceKm: 0.75,
      met: true,
    });
  });

  it("sem registro, ou numa quest sem meta de sessão, sessionLog é null", () => {
    expect(questDetail(treadmill()).sessionLog).toBeNull();
    expect(questDetail(detailInput()).sessionLog).toBeNull();
  });
});
