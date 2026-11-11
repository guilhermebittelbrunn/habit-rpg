import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { CONSISTENCY_DAYS, PROGRAM_DAYS } from "@/engine/constants";
import { dailyConsistency, type InsightInput, profileProgress, weekBreakdown } from "@/engine/insight";
import type { CompletionRecord, LocalDate, QuestId, WeekPlan } from "@/engine/types";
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

const FOUR_QUESTS: QuestId[] = ["water", "steps", "meditate", "reading"];

/** Every quest daily from week 1; the plan repeats while no review happens. */
function dailyPlan(questIds: readonly QuestId[]): WeekPlan {
  return weekPlanBuilder(
    1,
    questIds.map((questId) => weekItemBuilder(questId)),
  );
}

function input(overrides: Partial<InsightInput> = {}): InsightInput {
  return {
    program: PROGRAM,
    weeks: [dailyPlan(["water"])],
    quests: [programQuestBuilder("water")],
    completions: [],
    today: day(1),
    ...overrides,
  };
}

function fourQuests(overrides: Partial<InsightInput> = {}): InsightInput {
  return input({
    weeks: [dailyPlan(FOUR_QUESTS)],
    quests: FOUR_QUESTS.map((questId) => programQuestBuilder(questId)),
    ...overrides,
  });
}

describe("constância diária (R225)", () => {
  it("tem 14 dias, do mais antigo ao mais novo, e o último é hoje", () => {
    const { days } = dailyConsistency(input({ today: day(14) }));

    expect(days).toHaveLength(CONSISTENCY_DAYS);
    expect(days.map((entry) => entry.dayNumber)).toEqual(daysRange(1, 14));
    expect(days.at(-1)).toMatchObject({ date: day(14), open: true });
    expect(days.filter((entry) => entry.open)).toHaveLength(1);
  });

  it("no Dia 3, os 11 primeiros dias ficam fora do programa", () => {
    const { days } = dailyConsistency(input({ today: day(3) }));

    expect(days.slice(0, 11).every((entry) => entry.dayNumber === null && entry.percent === null)).toBe(true);
    expect(days.slice(0, 11).every((entry) => entry.scheduled === 0)).toBe(true);
    expect(days.slice(11).map((entry) => entry.dayNumber)).toEqual([1, 2, 3]);
  });

  it("hoje com 1 de 4 quests feita fica aberto com 25%", () => {
    const today = dailyConsistency(fourQuests({ completions: doneOn("water", [5]), today: day(5) })).days.at(
      -1,
    );

    expect(today).toEqual({ date: day(5), dayNumber: 5, done: 1, scheduled: 4, percent: 25, open: true });
  });

  it("dia sem quest agendada fica sem porcentagem", () => {
    const mondays = weekPlanBuilder(1, [weekItemBuilder("water", { frequency: 1, days: [0] })]);
    const { days } = dailyConsistency(input({ weeks: [mondays], today: day(3) }));

    expect(days.at(-3)).toMatchObject({ dayNumber: 1, scheduled: 1, percent: 0 });
    expect(days.at(-2)).toMatchObject({ dayNumber: 2, done: 0, scheduled: 0, percent: null });
  });

  it("quest pulada (sem conclusão) conta como agendada e não feita", () => {
    const { days } = dailyConsistency(fourQuests({ completions: doneOn("water", [1]), today: day(2) }));

    expect(days.at(-2)).toMatchObject({ dayNumber: 1, done: 1, scheduled: 4, percent: 25, open: false });
  });

  it("a versão mínima conta como feita", () => {
    const { days } = dailyConsistency(input({ completions: doneOn("water", [1], true), today: day(2) }));

    expect(days.at(-2)).toMatchObject({ dayNumber: 1, done: 1, scheduled: 1, percent: 100 });
  });

  it("depois do fim, o último dia é o Dia 66 e nenhum fica aberto", () => {
    const { days } = dailyConsistency(input({ today: day(70) }));

    expect(days.at(-1)).toMatchObject({ date: PROGRAM.endDate, dayNumber: PROGRAM_DAYS, open: false });
    expect(days[0]?.dayNumber).toBe(PROGRAM_DAYS - CONSISTENCY_DAYS + 1);
    expect(days.some((entry) => entry.open)).toBe(false);
  });

  it("quest pausada some dos dias depois de status_since", () => {
    const state = input({
      weeks: [dailyPlan(["water", "reading"])],
      quests: [
        programQuestBuilder("water"),
        programQuestBuilder("reading", { status: "paused", statusSince: day(3) }),
      ],
      today: day(5),
    });
    const scheduled = dailyConsistency(state)
      .days.slice(-5)
      .map((entry) => entry.scheduled);

    expect(scheduled).toEqual([2, 2, 2, 1, 1]);
  });
});

describe("taxa da constância (R226)", () => {
  it("concluir hoje não muda a taxa", () => {
    const before = dailyConsistency(input({ completions: doneOn("water", [1, 2]), today: day(4) }));
    const after = dailyConsistency(input({ completions: doneOn("water", [1, 2, 4]), today: day(4) }));

    expect(before.rate).toEqual({ done: 2, scheduled: 3, percent: 66 });
    expect(after.rate).toEqual(before.rate);
    expect(after.days.at(-1)).toMatchObject({ done: 1, percent: 100, open: true });
  });

  it("no Dia 1 não há dia fechado e a taxa fica sem porcentagem", () => {
    const { rate } = dailyConsistency(input({ completions: doneOn("water", [1]), today: day(1) }));

    expect(rate).toEqual({ done: 0, scheduled: 0, percent: null });
  });

  it("soma feitas e agendadas dos 13 dias fechados e arredonda para baixo", () => {
    const doneByDay = [4, 3, 4, 2, 4, 1, 4, 3, 0, 4, 4, 2, 3];
    const completions = doneByDay.flatMap((count, index) =>
      FOUR_QUESTS.slice(0, count).flatMap((questId) => doneOn(questId, [index + 1])),
    );
    const { rate, days } = dailyConsistency(fourQuests({ completions, today: day(14) }));

    const done = doneByDay.reduce((sum, count) => sum + count, 0);
    expect(rate).toEqual({ done, scheduled: 13 * 4, percent: Math.floor((done * 100) / (13 * 4)) });
    expect(days.slice(0, 13).map((entry) => entry.done)).toEqual(doneByDay);
  });

  it("depois do fim, os 14 dias entram na taxa", () => {
    const { rate } = dailyConsistency(
      input({ completions: doneOn("water", daysRange(53, 66)), today: day(70) }),
    );

    expect(rate).toEqual({ done: 14, scheduled: 14, percent: 100 });
  });
});

describe("semana do Insight (R227, provisória: semana do último dia fechado)", () => {
  it("no Dia 1 não há semana", () => {
    expect(weekBreakdown(input({ today: day(1) }))).toBeNull();
  });

  it("no Dia 8 mostra a semana 1 com os 7 dias", () => {
    const week = weekBreakdown(input({ today: day(8) }));

    expect(week?.weekNumber).toBe(1);
    expect(week?.quests).toEqual([
      { questId: "water", done: 0, scheduled: 7, percent: 0, standing: "lowest" },
    ]);
  });

  it("no Dia 14 mostra a semana 2 com os Dias 8 a 13", () => {
    const week = weekBreakdown(input({ completions: doneOn("water", daysRange(1, 14)), today: day(14) }));

    expect(week?.weekNumber).toBe(2);
    expect(week?.quests[0]).toMatchObject({ done: 6, scheduled: 6, percent: 100 });
  });

  it("depois do fim mostra a semana 10 até o Dia 66", () => {
    const week = weekBreakdown(input({ completions: doneOn("water", [64, 65]), today: day(70) }));

    expect(week?.weekNumber).toBe(10);
    expect(week?.quests[0]).toMatchObject({ done: 2, scheduled: 3, percent: 66 });
  });
});

describe("linhas da semana (R228)", () => {
  it("quest sem dia agendado nos dias fechados não aparece", () => {
    const plan = weekPlanBuilder(1, [
      weekItemBuilder("water"),
      weekItemBuilder("push_ups", { frequency: 3, days: [2, 4, 6] }),
    ]);
    const week = weekBreakdown(
      input({
        weeks: [plan],
        quests: [programQuestBuilder("water"), programQuestBuilder("push_ups")],
        today: day(9),
      }),
    );

    expect(week?.weekNumber).toBe(2);
    expect(week?.quests.map((row) => row.questId)).toEqual(["water"]);
  });

  it("quests na ordem do programa e pilares na ordem de PILLARS, só os que têm quest", () => {
    const week = weekBreakdown(fourQuests({ today: day(3) }));

    expect(week?.quests.map((row) => row.questId)).toEqual(FOUR_QUESTS);
    expect(week?.pillars.map((row) => row.pillar)).toEqual(["body", "mind", "fuel", "drive"]);
  });

  it("a soma das linhas de quest é a soma das linhas de pilar", () => {
    const quests: QuestId[] = ["water", "balanced_meal", "steps", "meditate"];
    const completions = [
      ...doneOn("water", [1, 2]),
      ...doneOn("balanced_meal", [1]),
      ...doneOn("steps", [1, 2, 3]),
    ];
    const week = weekBreakdown(
      input({
        weeks: [dailyPlan(quests)],
        quests: quests.map((questId) => programQuestBuilder(questId)),
        completions,
        today: day(4),
      }),
    );
    const total = (rows: readonly { done: number; scheduled: number }[]) =>
      rows.reduce((sum, row) => ({ done: sum.done + row.done, scheduled: sum.scheduled + row.scheduled }), {
        done: 0,
        scheduled: 0,
      });

    expect(total(week?.pillars ?? [])).toEqual(total(week?.quests ?? []));
    expect(week?.pillars.find((row) => row.pillar === "fuel")).toMatchObject({
      done: 3,
      scheduled: 6,
      percent: 50,
    });
  });
});

describe("destaque da semana (R229, provisória: só abaixo de 80% e empate pela ordem)", () => {
  function breakdown(doneDays: Partial<Record<QuestId, number[]>>, today = day(6)) {
    const completions = Object.entries(doneDays).flatMap(([questId, days]) =>
      doneOn(questId as QuestId, days ?? []),
    );
    return weekBreakdown(fourQuests({ completions, today }));
  }

  it("80% exato avança e 79% não", () => {
    const fiveDays = breakdown({
      water: [1, 2, 3, 4],
      steps: [1, 2, 3, 4, 5],
      meditate: [1, 2, 3, 4, 5],
      reading: [1, 2, 3, 4, 5],
    });
    expect(fiveDays?.quests[0]).toMatchObject({ questId: "water", percent: 80, standing: "advancing" });

    const fourteen = weekBreakdown(
      input({
        weeks: [dailyPlan(["water", "balanced_meal"])],
        quests: [programQuestBuilder("water"), programQuestBuilder("balanced_meal")],
        completions: [...doneOn("water", daysRange(1, 7)), ...doneOn("balanced_meal", [1, 2, 3, 4])],
        today: day(8),
      }),
    );
    expect(fourteen?.pillars).toEqual([
      { pillar: "fuel", done: 11, scheduled: 14, percent: 78, standing: "lowest" },
    ]);
  });

  it("a mais baixa abaixo de 80% é lowest e as outras abaixo ficam steady", () => {
    const week = breakdown({
      water: [1, 2, 3, 4, 5],
      steps: [1, 2, 3],
      meditate: [1, 2],
      reading: [1, 2, 3, 4],
    });

    expect(week?.quests.map((row) => row.standing)).toEqual(["advancing", "steady", "lowest", "advancing"]);
    expect(week?.lowestQuestId).toBe("meditate");
  });

  it("empate fica com a primeira na ordem do plano", () => {
    const week = breakdown({
      water: [1, 2, 3, 4, 5],
      steps: [1, 2],
      meditate: [1, 2],
      reading: [1, 2, 3, 4, 5],
    });

    expect(week?.quests.filter((row) => row.standing === "lowest").map((row) => row.questId)).toEqual([
      "steps",
    ]);
    expect(week?.quests.find((row) => row.questId === "meditate")?.standing).toBe("steady");
    expect(week?.lowestQuestId).toBe("steps");
  });

  it("com tudo em 80% ou mais, nenhuma linha é lowest", () => {
    const all = [1, 2, 3, 4, 5];
    const week = breakdown({ water: all, steps: [1, 2, 3, 4], meditate: all, reading: all });

    expect(week?.quests.every((row) => row.standing === "advancing")).toBe(true);
    expect(week?.pillars.every((row) => row.standing === "advancing")).toBe(true);
    expect(week?.lowestQuestId).toBeNull();
  });

  it("pilares seguem a mesma regra", () => {
    const week = breakdown({
      water: [1, 2, 3, 4, 5],
      steps: [1],
      meditate: [1, 2, 3],
      reading: [1, 2, 3, 4, 5],
    });

    expect(week?.pillars).toEqual([
      { pillar: "body", done: 1, scheduled: 5, percent: 20, standing: "lowest" },
      { pillar: "mind", done: 3, scheduled: 5, percent: 60, standing: "steady" },
      { pillar: "fuel", done: 5, scheduled: 5, percent: 100, standing: "advancing" },
      { pillar: "drive", done: 5, scheduled: 5, percent: 100, standing: "advancing" },
    ]);
  });
});

describe("progresso do Perfil (R230)", () => {
  it("o dia do programa fica entre 1 e 66", () => {
    expect(profileProgress(input({ today: day(14) }))).toMatchObject({
      dayNumber: 14,
      totalDays: PROGRAM_DAYS,
    });
    expect(profileProgress(input({ today: day(70) })).dayNumber).toBe(PROGRAM_DAYS);
    expect(profileProgress(input({ today: day(0) })).dayNumber).toBe(1);
  });

  it("conta as conclusões do programa até hoje, mínimas inclusas", () => {
    const completions = [...doneOn("water", [1, 2]), ...doneOn("steps", [2], true)];

    expect(profileProgress(input({ completions, today: day(3) })).doneCount).toBe(3);
  });

  it("conclusão fora do programa não conta", () => {
    const completions = [
      { questId: "water" as const, date: addDays(START, -1), minimal: false },
      ...doneOn("water", [1, 66]),
      { questId: "water" as const, date: addDays(PROGRAM.endDate, 1), minimal: false },
    ];

    expect(profileProgress(input({ completions, today: day(70) })).doneCount).toBe(2);
  });

  it("conclusão com data depois de hoje não conta", () => {
    const completions = doneOn("water", [1, 2, 3, 4]);

    expect(profileProgress(input({ completions, today: day(2) })).doneCount).toBe(2);
  });

  it("sem conclusão, zero", () => {
    expect(profileProgress(input({ today: day(1) })).doneCount).toBe(0);
  });
});

describe("telas do Insight e do Perfil: pureza e entrada", () => {
  it("mesma entrada, mesma saída", () => {
    const state = fourQuests({ completions: doneOn("water", daysRange(1, 9)), today: day(10) });

    expect(dailyConsistency(state)).toEqual(dailyConsistency(state));
    expect(weekBreakdown(state)).toEqual(weekBreakdown(state));
    expect(profileProgress(state)).toEqual(profileProgress(state));
  });

  it("data de hoje inválida é INVALID_PROGRESS_INPUT", () => {
    const state = input({ today: "2026-13-40" });
    const invalid = { code: "INVALID_PROGRESS_INPUT", details: { field: "date" } };

    expect(thrown(() => dailyConsistency(state))).toMatchObject(invalid);
    expect(thrown(() => weekBreakdown(state))).toMatchObject(invalid);
    expect(thrown(() => profileProgress(state))).toMatchObject(invalid);
  });
});
