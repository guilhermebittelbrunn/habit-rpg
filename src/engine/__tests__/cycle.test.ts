import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { PROGRAM_DAYS } from "@/engine/constants";
import { type CycleSummaryInput, cycleSummary } from "@/engine/insight";
import type { CompletionRecord, LocalDate, QuestId } from "@/engine/types";
import { xpForLevel } from "@/engine/xp";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const LAST_WEEK = 10;

function day(dayNumber: number): LocalDate {
  return addDays(PROGRAM.startDate, dayNumber - 1);
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

function doneOn(questId: QuestId, days: readonly number[], minimal = false): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal }));
}

function input(overrides: Partial<CycleSummaryInput> = {}): CycleSummaryInput {
  return {
    program: PROGRAM,
    weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
    quests: [programQuestBuilder("water")],
    completions: [],
    today: day(PROGRAM_DAYS + 1),
    totalXp: 0,
    commitmentSigned: true,
    ...overrides,
  };
}

describe("resumo do ciclo (MP-R8)", () => {
  it("fecha no Dia 66 com 66 dias", () => {
    expect(cycleSummary(input())).toMatchObject({ endDate: PROGRAM.endDate, totalDays: PROGRAM_DAYS });
  });

  it("o nível vem do XP de todos os programas", () => {
    expect(cycleSummary(input({ totalXp: xpForLevel(7) })).level).toBe(7);
    expect(cycleSummary(input({ totalXp: xpForLevel(7) - 1 })).level).toBe(6);
  });

  it("feitas conta todas as conclusões do programa, a versão mínima inclusive (MP-D11)", () => {
    const completions = [...doneOn("water", range(1, 10)), ...doneOn("water", range(11, 14), true)];

    expect(cycleSummary(input({ completions })).done).toBe(14);
  });

  it("feitas ignora conclusões fora dos 66 dias", () => {
    const completions = [...doneOn("water", [0, 1, 66]), ...doneOn("water", [PROGRAM_DAYS + 1])];

    expect(cycleSummary(input({ completions })).done).toBe(2);
  });

  it("formados lista as quests graduadas no programa, pela data", () => {
    const quests = [
      programQuestBuilder("water"),
      programQuestBuilder("reading", { status: "graduated", statusSince: day(42) }),
      programQuestBuilder("meditate", { status: "graduated", statusSince: day(28) }),
    ];

    expect(cycleSummary(input({ quests })).formed).toEqual([
      { questId: "meditate", graduatedOn: day(28) },
      { questId: "reading", graduatedOn: day(42) },
    ]);
  });
});

describe("compromisso no resumo do ciclo (MP-R8, MP-D12)", () => {
  it("cumprido a 70% exato (7 de 10)", () => {
    const quests = [programQuestBuilder("water", { status: "removed", statusSince: day(10) })];
    const commitment = cycleSummary(input({ quests, completions: doneOn("water", range(1, 7)) })).commitment;

    expect(commitment).toMatchObject({
      done: 7,
      scheduled: 10,
      percent: 70,
      meetsTarget: true,
      finished: true,
    });
  });

  it("não cumprido abaixo de 70%", () => {
    const commitment = cycleSummary(input({ completions: doneOn("water", range(1, 40)) })).commitment;

    expect(commitment).toMatchObject({ done: 40, scheduled: PROGRAM_DAYS, percent: 60, meetsTarget: false });
  });

  it("sem compromisso assinado, commitment nulo", () => {
    expect(cycleSummary(input({ commitmentSigned: false })).commitment).toBeNull();
  });
});

describe("quests ainda em formação (MP-R8, MP-D10)", () => {
  it("leva a meta e a frequência da última semana em vigor", () => {
    const weeks = [
      weekPlanBuilder(1, [weekItemBuilder("water", { goal: 1, frequency: 3, days: [0, 2, 4] })]),
      weekPlanBuilder(8, [weekItemBuilder("water", { goal: 2.5, frequency: 5, days: [0, 1, 2, 3, 4] })]),
    ];

    expect(cycleSummary(input({ weeks })).inProgress).toEqual([
      {
        questId: "water",
        goalDisplay: { kind: "amount", unit: "liters", limit: false },
        goal: 2.5,
        session: null,
        frequency: 5,
      },
    ]);
  });

  it("quest sim/não vai sem meta", () => {
    const weeks = [
      weekPlanBuilder(LAST_WEEK, [weekItemBuilder("plan_day", { frequency: 4, days: [0, 1, 2, 3] })]),
    ];
    const quests = [programQuestBuilder("plan_day")];

    expect(cycleSummary(input({ weeks, quests })).inProgress).toEqual([
      { questId: "plan_day", goalDisplay: { kind: "check" }, goal: null, session: null, frequency: 4 },
    ]);
  });

  it("pausada, removida, graduada e de primeira semana ficam fora", () => {
    const weeks = [
      weekPlanBuilder(1, [
        weekItemBuilder("water"),
        weekItemBuilder("reading"),
        weekItemBuilder("meditate"),
        weekItemBuilder("journal"),
        weekItemBuilder("stretching"),
      ]),
    ];
    const quests = [
      programQuestBuilder("water"),
      programQuestBuilder("reading", { status: "paused", statusSince: day(30) }),
      programQuestBuilder("meditate", { status: "removed", statusSince: day(30) }),
      programQuestBuilder("journal", { status: "graduated", statusSince: day(35) }),
      programQuestBuilder("stretching", { status: "finished", statusSince: day(7) }),
    ];

    expect(cycleSummary(input({ weeks, quests })).inProgress.map((quest) => quest.questId)).toEqual([
      "water",
    ]);
  });

  it("segue a ordem do plano", () => {
    const weeks = [weekPlanBuilder(1, [weekItemBuilder("reading"), weekItemBuilder("water")])];
    const quests = [programQuestBuilder("water"), programQuestBuilder("reading")];

    expect(cycleSummary(input({ weeks, quests })).inProgress.map((quest) => quest.questId)).toEqual([
      "water",
      "reading",
    ]);
  });

  it("lista vazia quando nenhuma quest segue ativa", () => {
    const quests = [programQuestBuilder("water", { status: "graduated", statusSince: day(49) })];

    expect(cycleSummary(input({ quests })).inProgress).toEqual([]);
  });
});

describe("determinismo e entrada inválida", () => {
  it("a mesma entrada dá o mesmo resumo", () => {
    const value = input({ completions: doneOn("water", range(1, 30)), totalXp: 1200 });

    expect(cycleSummary(value)).toEqual(cycleSummary(value));
  });

  it("recusa hoje fora do formato", () => {
    expect(() => cycleSummary(input({ today: "14/01/2027" }))).toThrowError(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }),
    );
  });
});
