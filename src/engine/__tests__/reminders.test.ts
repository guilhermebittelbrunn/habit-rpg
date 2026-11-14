import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { ANCHOR_DEFAULT_TIMES, MAX_SCHEDULED_REMINDERS } from "@/engine/constants";
import { EngineError } from "@/engine/errors";
import { nextCycle, weekStartDate } from "@/engine/progression";
import {
  type ReminderScheduleInput,
  reminderSchedule,
  resolveAnchorTimes,
  shiftAnchorTime,
  withAnchorTime,
} from "@/engine/reminders";
import type {
  CompletionRecord,
  LocalDate,
  ProgramQuest,
  QuestId,
  ReminderItem,
  WeekItem,
  WeekPlan,
} from "@/engine/types";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;
const DEFAULT_TIMES = resolveAnchorTimes({});
const EVERY_OTHER_DAY: Partial<WeekItem> = { frequency: 3, days: [0, 2, 4] };

function dayNumber(day: number): LocalDate {
  return addDays(START, day - 1);
}

function dateIn(weekNumber: number, offset: number): LocalDate {
  return addDays(weekStartDate(START, weekNumber), offset);
}

function doneBetween(questId: QuestId, from: LocalDate, to: LocalDate): CompletionRecord[] {
  const completions: CompletionRecord[] = [];
  for (let date = from; date <= to; date = addDays(date, 1))
    completions.push({ questId, date, minimal: false });
  return completions;
}

/** Done on every day of the program but today, which still waits for its reminder. */
function doneButToday(questId: QuestId, today: LocalDate): CompletionRecord[] {
  return doneBetween(questId, START, PROGRAM.endDate).filter((completion) => completion.date !== today);
}

function doneOn(questId: QuestId, ...dates: LocalDate[]): CompletionRecord[] {
  return dates.map((date) => ({ questId, date, minimal: false }));
}

function schedule(overrides: Partial<ReminderScheduleInput> = {}): ReminderItem[] {
  return reminderSchedule({
    program: PROGRAM,
    weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
    quests: [programQuestBuilder("water")],
    completions: [],
    skips: [],
    today: START,
    nowMinutes: 0,
    anchorTimes: DEFAULT_TIMES,
    ...overrides,
  });
}

function datesOf(items: readonly ReminderItem[], questId: QuestId, kind: ReminderItem["kind"]): LocalDate[] {
  return items.filter((item) => item.questId === questId && item.kind === kind).map((item) => item.date);
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

describe("lembrete diário (R180)", () => {
  it("quest nas semanas 1 a 3 tem lembrete nos dias agendados", () => {
    const items = schedule({ completions: doneButToday("water", dayNumber(2)), today: dayNumber(2) });

    expect(datesOf(items, "water", "daily")).toEqual(
      Array.from({ length: 20 }, (_, index) => dayNumber(index + 2)),
    );
    expect(items.every((item) => item.kind === "daily")).toBe(true);
  });

  it("quest na semana 4 não tem lembrete diário", () => {
    expect(schedule({ completions: doneButToday("water", dayNumber(22)), today: dayNumber(22) })).toEqual([]);
  });

  it("quest de 3× por semana não tem lembrete nos outros dias", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("push_ups", EVERY_OTHER_DAY)])],
      quests: [programQuestBuilder("push_ups")],
      completions: doneButToday("push_ups", START),
    });

    expect(datesOf(items, "push_ups", "daily")).toEqual(
      [1, 2, 3].flatMap((week) => [0, 2, 4].map((offset) => dateIn(week, offset))),
    );
  });

  it("semana sem revisão repete os dias da anterior", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("push_ups", { frequency: 1, days: [3] })])],
      quests: [programQuestBuilder("push_ups")],
      completions: doneButToday("push_ups", START),
    });

    expect(datesOf(items, "push_ups", "daily")).toEqual([dateIn(1, 3), dateIn(2, 3), dateIn(3, 3)]);
  });

  it("quest que entrou na semana 4 do programa tem lembrete diário na semana 1 dela", () => {
    const week4 = weekStartDate(START, 4);
    const items = schedule({
      weeks: [
        weekPlanBuilder(1, [weekItemBuilder("water")]),
        weekPlanBuilder(4, [weekItemBuilder("water"), weekItemBuilder("reading")]),
      ],
      quests: [
        programQuestBuilder("water"),
        programQuestBuilder("reading", { startDate: week4, origin: "suggestion" }),
      ],
      completions: [...doneButToday("water", week4), ...doneButToday("reading", week4)],
      today: week4,
    });

    expect(datesOf(items, "water", "daily")).toEqual([]);
    expect(datesOf(items, "reading", "daily")).toEqual(
      Array.from({ length: 21 }, (_, index) => addDays(week4, index)),
    );
  });
});

describe("quest que segue para o próximo ciclo (NC-R2)", () => {
  const next = nextCycle({
    program: PROGRAM,
    weeks: [weekPlanBuilder(10, [weekItemBuilder("push_ups", { goal: 20, ...EVERY_OTHER_DAY })])],
    quests: [programQuestBuilder("push_ups")],
    startDate: addDays(PROGRAM.endDate, 1),
  });
  const nextSchedule = (quests: readonly ProgramQuest[]) =>
    reminderSchedule({
      program: next.program,
      weeks: [next.week],
      quests,
      completions: [],
      skips: [],
      today: next.program.startDate,
      nowMinutes: 0,
      anchorTimes: DEFAULT_TIMES,
    });

  it("quest que segue não tem lembrete diário, só resgate", () => {
    const items = nextSchedule(next.quests);

    expect(datesOf(items, "push_ups", "daily")).toEqual([]);
    expect(datesOf(items, "push_ups", "rescue")).not.toEqual([]);
  });

  it("a mesma quest começando do zero teria lembrete diário", () => {
    const fresh = next.quests.map((quest) => ({ ...quest, startDate: next.program.startDate }));

    expect(datesOf(nextSchedule(fresh), "push_ups", "daily")).not.toEqual([]);
  });
});

describe("horário da âncora (R181, R182 e R183)", () => {
  it("lembrete sai no horário da âncora", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("reading")])],
      quests: [programQuestBuilder("water"), programQuestBuilder("reading", { anchor: "breakfast" })],
    });

    expect(items.find((item) => item.questId === "water")?.minutes).toBe(ANCHOR_DEFAULT_TIMES.wake_up);
    expect(items.find((item) => item.questId === "reading")?.minutes).toBe(ANCHOR_DEFAULT_TIMES.breakfast);
  });

  it("ajuste do horário da âncora move os lembretes dela", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("reading")])],
      quests: [programQuestBuilder("water"), programQuestBuilder("reading", { anchor: "breakfast" })],
      anchorTimes: resolveAnchorTimes({ wake_up: 435 }),
    });

    expect(new Set(items.filter((item) => item.questId === "water").map((item) => item.minutes))).toEqual(
      new Set([435]),
    );
    expect(new Set(items.filter((item) => item.questId === "reading").map((item) => item.minutes))).toEqual(
      new Set([ANCHOR_DEFAULT_TIMES.breakfast]),
    );
  });

  it("sem ajuste, cada âncora usa o horário padrão", () => {
    expect(resolveAnchorTimes({})).toEqual(ANCHOR_DEFAULT_TIMES);
    expect(resolveAnchorTimes({ bedtime: 1380 })).toEqual({ ...ANCHOR_DEFAULT_TIMES, bedtime: 1380 });
  });

  it("ajuste igual ao horário padrão sai dos ajustes gravados", () => {
    expect(withAnchorTime({ bedtime: 1380 }, "wake_up", 435)).toEqual({ bedtime: 1380, wake_up: 435 });
    expect(withAnchorTime({ wake_up: 435 }, "wake_up", ANCHOR_DEFAULT_TIMES.wake_up)).toEqual({});
  });

  it("o ajuste anda 15 min e dá a volta na meia-noite", () => {
    expect(shiftAnchorTime(420, 1)).toBe(435);
    expect(shiftAnchorTime(420, -1)).toBe(405);
    expect(shiftAnchorTime(1425, 1)).toBe(0);
    expect(shiftAnchorTime(0, -1)).toBe(1425);
  });
});

describe("hoje (R184)", () => {
  it("lembrete de hoje some quando a quest foi feita", () => {
    const items = schedule({ completions: doneOn("water", START) });

    expect(items.filter((item) => item.date === START)).toEqual([]);
    expect(items[0]?.date).toBe(dayNumber(2));
  });

  it("lembrete de hoje some quando a quest foi pulada", () => {
    const items = schedule({ skips: [{ questId: "water", date: START, reason: null }] });

    expect(items.filter((item) => item.date === START)).toEqual([]);
  });

  it("horário que já passou hoje não é agendado", () => {
    const wakeUp = ANCHOR_DEFAULT_TIMES.wake_up;

    expect(schedule({ nowMinutes: wakeUp }).filter((item) => item.date === START)).toEqual([]);
    expect(schedule({ nowMinutes: wakeUp - 1 }).filter((item) => item.date === START)).toHaveLength(1);
  });
});

describe("resgate (R185, R186 e R187)", () => {
  it("duas faltas seguidas agendam o resgate para o próximo dia da quest", () => {
    const items = schedule({ today: dayNumber(3) });

    expect(items[0]).toEqual({
      kind: "rescue",
      questId: "water",
      anchor: "wake_up",
      date: dayNumber(3),
      minutes: ANCHOR_DEFAULT_TIMES.wake_up,
      clock: null,
      minimal: true,
    });
  });

  it("a terceira falta seguida não agenda outro resgate", () => {
    expect(datesOf(schedule(), "water", "rescue")).toEqual([dayNumber(3)]);
  });

  it("uma conclusão depois das faltas zera a contagem", () => {
    const items = schedule({ completions: doneOn("water", dayNumber(4)), today: dayNumber(5) });

    expect(datesOf(items, "water", "rescue")).toEqual([dayNumber(7)]);
  });

  it("pulo conta como falta para o resgate", () => {
    const items = schedule({
      today: dayNumber(3),
      skips: [
        { questId: "water", date: dayNumber(1), reason: "no_time" },
        { questId: "water", date: dayNumber(2), reason: "away" },
      ],
    });

    expect(datesOf(items, "water", "rescue")).toEqual([dayNumber(3)]);
  });

  it("o resgate vale depois da semana 3", () => {
    const items = schedule({
      completions: doneBetween("water", START, dayNumber(21)),
      today: dayNumber(22),
    });

    expect(items.map((item) => [item.kind, item.date])).toEqual([["rescue", dayNumber(24)]]);
  });

  it("sem conclusões futuras, o resgate cai duas ocorrências depois da última feita", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("push_ups", EVERY_OTHER_DAY)])],
      quests: [programQuestBuilder("push_ups")],
      completions: doneOn("push_ups", dateIn(1, 0)),
      today: dateIn(1, 1),
    });

    expect(datesOf(items, "push_ups", "rescue")).toEqual([dateIn(2, 0)]);
  });

  it("concluir hoje empurra o resgate", () => {
    const yesterdayDone = doneOn("water", dayNumber(1));
    const before = schedule({ completions: yesterdayDone, today: dayNumber(2) });
    const after = schedule({
      completions: [...yesterdayDone, ...doneOn("water", dayNumber(2))],
      today: dayNumber(2),
    });

    expect(datesOf(before, "water", "rescue")).toEqual([dayNumber(4)]);
    expect(datesOf(after, "water", "rescue")).toEqual([dayNumber(5)]);
  });

  it("no dia do resgate o lembrete diário da quest não sai", () => {
    const items = schedule();

    expect(items.filter((item) => item.date === dayNumber(3))).toEqual([
      expect.objectContaining({ kind: "rescue", questId: "water" }),
    ]);
  });
});

describe("limite de 64 (R188)", () => {
  const dailyQuests: QuestId[] = ["water", "social_media", "meditate", "journal", "reading"];
  const weeks: WeekPlan[] = [
    weekPlanBuilder(1, [
      ...dailyQuests.map((questId) => weekItemBuilder(questId)),
      weekItemBuilder("push_ups", { frequency: 1, days: [0] }),
    ]),
  ];
  const questIds: QuestId[] = [...dailyQuests, "push_ups"];
  const quests: ProgramQuest[] = questIds.map((questId) => programQuestBuilder(questId));
  const items = schedule({ weeks, quests });

  it("no máximo 64, resgates primeiro", () => {
    expect(items).toHaveLength(MAX_SCHEDULED_REMINDERS);
    expect(items.filter((item) => item.kind === "rescue").map((item) => [item.questId, item.date])).toEqual([
      ...dailyQuests.map((questId) => [questId, dayNumber(3)]),
      ["push_ups", dateIn(3, 0)],
    ]);
    const lastDaily = items.filter((item) => item.kind === "daily").at(-1);
    expect(lastDaily?.date).toBe(dayNumber(13));
  });

  it("empate pela ordem das quests no programa", () => {
    expect(items.filter((item) => item.date === dayNumber(13)).map((item) => item.questId)).toEqual([
      "water",
    ]);
    expect(items.filter((item) => item.date === START).map((item) => item.questId)).toEqual([
      ...dailyQuests,
      "push_ups",
    ]);
  });

  it("lista final em ordem de horário", () => {
    const byTime = [...items].sort(
      (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || a.minutes - b.minutes,
    );

    expect(items.map((item) => [item.date, item.minutes])).toEqual(
      byTime.map((item) => [item.date, item.minutes]),
    );
    expect(items.at(-1)).toEqual(expect.objectContaining({ kind: "rescue", questId: "push_ups" }));
  });
});

describe("fim do programa e status da quest (R189)", () => {
  it("nada depois do Dia 66", () => {
    const week9 = weekStartDate(START, 9);
    const items = schedule({
      weeks: [
        weekPlanBuilder(1, [weekItemBuilder("water")]),
        weekPlanBuilder(9, [weekItemBuilder("reading")]),
      ],
      quests: [programQuestBuilder("reading", { startDate: week9 })].concat(
        programQuestBuilder("water", { status: "graduated", statusSince: dayNumber(21) }),
      ),
      completions: doneButToday("reading", week9),
      today: week9,
    });

    expect(datesOf(items, "reading", "daily").at(-1)).toBe(PROGRAM.endDate);
    expect(schedule({ today: addDays(PROGRAM.endDate, 1) })).toEqual([]);
  });

  it("quest pausada, removida ou graduada não tem lembrete", () => {
    for (const status of ["paused", "removed", "graduated"] as const) {
      const items = schedule({
        quests: [programQuestBuilder("water", { status, statusSince: dayNumber(5) })],
        today: dayNumber(2),
      });

      expect(items).toEqual([]);
    }
  });
});

describe("agenda de lembretes", () => {
  it("quests de sono levam o horário da semana", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("wake_on_time", { goal: 450 }), weekItemBuilder("water")])],
      quests: [programQuestBuilder("wake_on_time"), programQuestBuilder("water")],
    });

    expect(items.find((item) => item.questId === "wake_on_time")?.clock).toBe(450);
    expect(items.find((item) => item.questId === "water")?.clock).toBeNull();
  });

  it("lembrete diário nas semanas 1 a 3 pede a versão mínima", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("push_ups", { goal: 15 })])],
      quests: [programQuestBuilder("push_ups")],
      completions: doneButToday("push_ups", START),
    });
    const daily = items.filter((item) => item.kind === "daily");

    expect(daily).toHaveLength(21);
    expect(daily.every((item) => item.minimal)).toBe(true);
  });

  it("quest de sono não pede a versão mínima", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("wake_on_time", { goal: 450 })])],
      quests: [programQuestBuilder("wake_on_time")],
    });

    expect(items[0]).toMatchObject({ questId: "wake_on_time", kind: "daily", minimal: false, clock: 450 });
  });

  it("quest sem versão mínima no catálogo fica com a ação", () => {
    const items = schedule({
      weeks: [weekPlanBuilder(1, [weekItemBuilder("phone_out_of_bedroom")])],
      quests: [programQuestBuilder("phone_out_of_bedroom")],
    });

    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => !item.minimal)).toBe(true);
  });

  it("resgate depois da semana 3 não pede a versão mínima", () => {
    const items = schedule({
      completions: doneBetween("water", START, dayNumber(21)),
      today: dayNumber(22),
    });

    expect(items).toEqual([expect.objectContaining({ kind: "rescue", date: dayNumber(24), minimal: false })]);
  });

  it("mesma entrada, mesma lista", () => {
    expect(schedule({ today: dayNumber(4) })).toEqual(schedule({ today: dayNumber(4) }));
  });

  it("entrada inválida lança INVALID_REMINDER_INPUT", () => {
    const cases: [Partial<ReminderScheduleInput>, string][] = [
      [{ anchorTimes: { ...DEFAULT_TIMES, lunch: 1440 } }, "anchorTime"],
      [{ nowMinutes: 1.5 }, "nowMinutes"],
      [{ nowMinutes: -1 }, "nowMinutes"],
      [{ today: "2026-02-30" }, "today"],
    ];
    for (const [overrides, field] of cases) {
      const error = thrown(() => schedule(overrides));
      expect(error).toBeInstanceOf(EngineError);
      expect(error).toMatchObject({ code: "INVALID_REMINDER_INPUT", details: { field } });
    }
    expect(thrown(() => resolveAnchorTimes({ dinner: -15 }))).toMatchObject({
      code: "INVALID_REMINDER_INPUT",
    });
    expect(thrown(() => shiftAnchorTime(1440, 1))).toMatchObject({ code: "INVALID_REMINDER_INPUT" });
  });
});
