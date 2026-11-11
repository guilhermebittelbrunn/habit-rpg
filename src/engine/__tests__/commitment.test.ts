import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { commitmentProgress, type InsightInput } from "@/engine/insight";
import type { CompletionRecord, LocalDate, QuestId } from "@/engine/types";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();

function day(dayNumber: number): LocalDate {
  return addDays(PROGRAM.startDate, dayNumber - 1);
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

function doneOn(questId: QuestId, days: readonly number[], minimal = false): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal }));
}

function input(overrides: Partial<InsightInput> = {}): InsightInput {
  return {
    program: PROGRAM,
    weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
    quests: [programQuestBuilder("water")],
    completions: [],
    today: day(1),
    ...overrides,
  };
}

describe("andamento do compromisso (MS-R4)", () => {
  it("no Dia 1 nada foi fechado e o andamento fica sem porcentagem", () => {
    expect(commitmentProgress(input({ completions: doneOn("water", [1]) }))).toMatchObject({
      done: 0,
      scheduled: 0,
      percent: null,
      meetsTarget: null,
      finished: false,
    });
  });

  it("antes do Dia 1 não há andamento", () => {
    expect(commitmentProgress(input({ today: day(-3) }))).toMatchObject({ scheduled: 0, percent: null });
  });

  it("conta a versão mínima como feita e o pulo como não feita", () => {
    const completions = [...doneOn("water", [1, 2]), ...doneOn("water", [3], true)];

    expect(commitmentProgress(input({ completions, today: day(5) }))).toMatchObject({
      done: 3,
      scheduled: 4,
      percent: 75,
    });
  });

  it("hoje só conta amanhã", () => {
    const completions = doneOn("water", [1, 2, 3]);

    expect(commitmentProgress(input({ completions, today: day(3) }))).toMatchObject({
      done: 2,
      scheduled: 2,
    });
    expect(commitmentProgress(input({ completions, today: day(4) }))).toMatchObject({
      done: 3,
      scheduled: 3,
    });
  });

  it("usa o plano de cada semana quando a frequência muda na semana 2", () => {
    const weeks = [
      weekPlanBuilder(1, [weekItemBuilder("water", { frequency: 2, days: [0, 3] })]),
      weekPlanBuilder(2, [weekItemBuilder("water")]),
    ];

    expect(commitmentProgress(input({ weeks, today: day(15) }))).toMatchObject({ scheduled: 2 + 7 });
  });

  it("uma quest graduada no Dia 4 conta até o Dia 4 e deixa de contar depois", () => {
    const weeks = [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("reading")])];
    const quests = [
      programQuestBuilder("water"),
      programQuestBuilder("reading", { status: "graduated", statusSince: day(4) }),
    ];

    expect(commitmentProgress(input({ weeks, quests, today: day(6) }))).toMatchObject({ scheduled: 5 + 4 });
  });
});

describe("meta do compromisso (MS-R5)", () => {
  /** Ten water days closed, `done` of them done. */
  const tenDays = (done: number) =>
    commitmentProgress(input({ completions: doneOn("water", range(1, done)), today: day(11) }));

  it("a meta é 70%", () => {
    expect(tenDays(7).targetPercent).toBe(70);
  });

  it("7 de 10 cumpre a meta de 70%", () => {
    expect(tenDays(7)).toMatchObject({ done: 7, scheduled: 10, percent: 70, meetsTarget: true });
  });

  it("6 de 10 não cumpre", () => {
    expect(tenDays(6)).toMatchObject({ percent: 60, meetsTarget: false });
  });

  it("69 de 100 não cumpre", () => {
    const weeks = [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("reading")])];
    const quests = [programQuestBuilder("water"), programQuestBuilder("reading")];
    const completions = [...doneOn("water", range(1, 50)), ...doneOn("reading", range(1, 19))];

    expect(commitmentProgress(input({ weeks, quests, completions, today: day(51) }))).toMatchObject({
      done: 69,
      scheduled: 100,
      percent: 69,
      meetsTarget: false,
    });
  });

  it("72% aparece como 72 e cumpre", () => {
    const completions = doneOn("water", range(1, 18));

    expect(commitmentProgress(input({ completions, today: day(26) }))).toMatchObject({
      done: 18,
      scheduled: 25,
      percent: 72,
      meetsTarget: true,
    });
  });
});

describe("resultado no Dia 66 (MS-R6)", () => {
  it("no Dia 66 ainda não está finished", () => {
    expect(commitmentProgress(input({ today: PROGRAM.endDate })).finished).toBe(false);
  });

  it("depois do Dia 66 a conta para no Dia 66 e marca finished", () => {
    const completions = doneOn("water", range(1, 66));
    const progress = commitmentProgress(input({ completions, today: addDays(PROGRAM.endDate, 10) }));

    expect(progress).toMatchObject({
      done: 66,
      scheduled: 66,
      percent: 100,
      meetsTarget: true,
      finished: true,
    });
    expect(progress.endDate).toBe(PROGRAM.endDate);
  });

  it("a mesma entrada dá o mesmo andamento", () => {
    const value = input({ completions: doneOn("water", [1, 2]), today: day(4) });

    expect(commitmentProgress(value)).toEqual(commitmentProgress(value));
  });
});
