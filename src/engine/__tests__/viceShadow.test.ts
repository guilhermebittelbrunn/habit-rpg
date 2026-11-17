import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { SHADOW_STAGE_STARTS } from "@/engine/constants";
import type { Vice } from "@/engine/questionnaire";
import type { CompletionRecord, LocalDate, QuestId, WeekPlan, WeekReviewResult } from "@/engine/types";
import { shadowChanges, shadowStageFor, viceOfQuest, viceShadow, visibleShadowChanges } from "@/engine/xp";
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

function doneOn(questId: QuestId, days: readonly number[]): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal: false }));
}

const ALCOHOL_WEEK = weekPlanBuilder(1, [weekItemBuilder("no_alcohol")]);

function alcoholShadow(doneDays: readonly number[], today: number, vices: readonly Vice[] = ["alcohol"]) {
  return viceShadow({
    program: PROGRAM,
    weeks: [ALCOHOL_WEEK],
    quest: programQuestBuilder("no_alcohol"),
    completions: doneOn("no_alcohol", doneDays),
    vices,
    today: day(today),
  });
}

function alcoholChanges(doneDays: readonly number[], weekNumber: number, weeks: readonly WeekPlan[] = []) {
  return shadowChanges({
    program: PROGRAM,
    weeks: [ALCOHOL_WEEK, ...weeks],
    quests: [programQuestBuilder("no_alcohol")],
    completions: doneOn("no_alcohol", doneDays),
    vices: ["alcohol"],
    week: weekPlanBuilder(weekNumber, ALCOHOL_WEEK.items),
    lastDay: day(weekNumber * 7),
  });
}

describe("estágio da sombra pelo streak (VS-R1)", () => {
  it("VS-R1: forte de 0 a 6, enfraquecida de 7 a 20, quase vencida a partir de 21", () => {
    expect([0, 6, 7, 20, 21, 40].map(shadowStageFor)).toEqual([
      "strong",
      "strong",
      "weak",
      "weak",
      "fading",
      "fading",
    ]);
    expect(SHADOW_STAGE_STARTS).toEqual({ strong: 0, weak: 7, fading: 21 });
  });

  it("VS-R1: no Dia 1 sem conclusão a sombra é forte e faltam 7", () => {
    expect(alcoholShadow([], 1)).toEqual({
      questId: "no_alcohol",
      vice: "alcohol",
      stage: "strong",
      streak: 0,
      toNextStage: 7,
    });
  });

  it("VS-R1: 7 seguidas enfraquecem e 21 seguidas deixam quase vencida", () => {
    expect(alcoholShadow(range(1, 7), 8)?.stage).toBe("weak");
    expect(alcoholShadow(range(1, 21), 22)?.stage).toBe("fading");
  });
});

describe("quem tem sombra (VS-R2, VS-R3)", () => {
  it("VS-R2: redes sem o vício marcado não tem sombra", () => {
    expect(
      viceShadow({
        program: PROGRAM,
        weeks: [weekPlanBuilder(1, [weekItemBuilder("social_media")])],
        quest: programQuestBuilder("social_media"),
        completions: [],
        vices: ["alcohol"],
        today: day(1),
      }),
    ).toBeNull();
    expect(alcoholShadow([], 1, [])).toBeNull();
  });

  it("VS-R2: refeição equilibrada com junk food marcada tem a sombra da junk food", () => {
    const shadow = viceShadow({
      program: PROGRAM,
      weeks: [weekPlanBuilder(1, [weekItemBuilder("balanced_meal")])],
      quest: programQuestBuilder("balanced_meal"),
      completions: [],
      vices: ["smoking", "junk_food"],
      today: day(1),
    });

    expect(shadow?.vice).toBe("junk_food");
    expect(viceOfQuest("focus_block", ["procrastination"])).toBe("procrastination");
  });

  it("VS-R2: quest fora de QUEST_BY_VICE não tem sombra", () => {
    const all: Vice[] = [
      "social_media",
      "porn",
      "smoking",
      "gaming",
      "junk_food",
      "alcohol",
      "procrastination",
    ];

    expect(viceOfQuest("reading", all)).toBeNull();
    expect(
      viceShadow({
        program: PROGRAM,
        weeks: [weekPlanBuilder(1, [weekItemBuilder("reading")])],
        quest: programQuestBuilder("reading"),
        completions: [],
        vices: all,
        today: day(1),
      }),
    ).toBeNull();
  });

  it("VS-R3: quest graduada não tem sombra", () => {
    expect(
      viceShadow({
        program: PROGRAM,
        weeks: [ALCOHOL_WEEK],
        quest: programQuestBuilder("no_alcohol", { status: "graduated", statusSince: day(21) }),
        completions: doneOn("no_alcohol", range(1, 21)),
        vices: ["alcohol"],
        today: day(22),
      }),
    ).toBeNull();
  });

  it("VS-R3: quest removida ou encerrada não tem sombra; pausada mantém a sombra", () => {
    const shadowWith = (status: "paused" | "removed" | "finished") =>
      viceShadow({
        program: PROGRAM,
        weeks: [ALCOHOL_WEEK, weekPlanBuilder(2, [])],
        quest: programQuestBuilder("no_alcohol", { status, statusSince: day(7) }),
        completions: doneOn("no_alcohol", range(1, 7)),
        vices: ["alcohol"],
        today: day(10),
      });

    expect(shadowWith("removed")).toBeNull();
    expect(shadowWith("finished")).toBeNull();
    expect(shadowWith("paused")).toMatchObject({ vice: "alcohol", stage: "weak" });
  });
});

describe("recaída e piso (VS-R4 a VS-R7)", () => {
  it("VS-R4: quase vencida volta a enfraquecida quando o streak zera", () => {
    expect(alcoholShadow(range(1, 21), 24)).toMatchObject({ stage: "weak", streak: 0, toNextStage: 21 });
  });

  it("VS-R4: enfraquecida volta a forte", () => {
    expect(alcoholShadow(range(1, 7), 10)).toMatchObject({ stage: "strong", streak: 0, toNextStage: 7 });
  });

  it("VS-R4: forte continua forte", () => {
    expect(alcoholShadow(range(1, 3), 6)?.stage).toBe("strong");
  });

  it("VS-R4: falta com o streak já em 0 não volta outro estágio", () => {
    expect(alcoholShadow(range(1, 21), 31)?.stage).toBe("weak");
  });

  it("VS-R5: com piso enfraquecida e streak 3, continua enfraquecida", () => {
    expect(alcoholShadow([...range(1, 21), 24, 25, 26], 27)).toMatchObject({ stage: "weak", streak: 3 });
  });

  it("VS-R5: com piso enfraquecida e streak 21, quase vencida", () => {
    expect(alcoholShadow([...range(1, 21), ...range(24, 44)], 45)).toMatchObject({
      stage: "fading",
      streak: 21,
    });
  });

  it("VS-R6: falta isolada depois de 7 seguidas mantém a enfraquecida", () => {
    expect(alcoholShadow(range(1, 7), 9)).toMatchObject({ stage: "weak", streak: 7 });
  });

  it("VS-R7: hoje sem conclusão não volta a sombra", () => {
    expect(alcoholShadow(range(1, 7), 8)).toMatchObject({ stage: "weak", streak: 7 });
  });

  it("VS-R7: quest que começou no meio do programa conta a partir da primeira semana dela", () => {
    const weeks = [
      weekPlanBuilder(1, [weekItemBuilder("reading")]),
      weekPlanBuilder(3, [weekItemBuilder("reading"), weekItemBuilder("no_alcohol")]),
    ];
    const shadowOn = (today: number) =>
      viceShadow({
        program: PROGRAM,
        weeks,
        quest: programQuestBuilder("no_alcohol", { startDate: day(15) }),
        completions: doneOn("no_alcohol", range(15, 21)),
        vices: ["alcohol"],
        today: day(today),
      });

    expect(shadowOn(14)).toMatchObject({ stage: "strong", streak: 0, toNextStage: 7 });
    expect(shadowOn(22)).toMatchObject({ stage: "weak", streak: 7 });
  });
});

describe("quanto falta (VS-R8)", () => {
  it("VS-R8: streak 3 na forte faltam 4", () => {
    expect(alcoholShadow(range(1, 3), 4)?.toNextStage).toBe(4);
  });

  it("VS-R8: piso enfraquecida e streak 3 faltam 18", () => {
    expect(alcoholShadow([...range(1, 21), 24, 25, 26], 27)?.toNextStage).toBe(18);
  });

  it("VS-R8: quase vencida não tem próximo", () => {
    expect(alcoholShadow(range(1, 25), 26)).toMatchObject({ stage: "fading", toNextStage: null });
  });
});

describe("mudança de estágio na revisão (VS-R9, VS-R10)", () => {
  it("VS-R9: 7 seguidas na semana 1 dão forte → enfraquecida", () => {
    expect(alcoholChanges(range(1, 7), 1)).toEqual([
      { questId: "no_alcohol", vice: "alcohol", from: "strong", to: "weak" },
    ]);
  });

  it("VS-R9: duas faltas no fim da semana dão quase vencida → enfraquecida", () => {
    expect(alcoholChanges(range(1, 26), 4)).toEqual([
      { questId: "no_alcohol", vice: "alcohol", from: "fading", to: "weak" },
    ]);
  });

  it("VS-R9: sem mudança, sem linha", () => {
    expect(alcoholChanges(range(1, 3), 1)).toEqual([]);
    expect(alcoholChanges(range(1, 14), 2)).toEqual([]);
  });

  it("VS-R9: a última ocorrência da semana conta como falta mesmo sem conclusão", () => {
    expect(alcoholChanges(range(1, 12), 2)).toEqual([
      { questId: "no_alcohol", vice: "alcohol", from: "weak", to: "strong" },
    ]);
    expect(alcoholChanges(range(1, 13), 2)).toEqual([]);
  });

  it("VS-R9: só entram quests ativas e com o vício marcado", () => {
    const base = {
      program: PROGRAM,
      weeks: [ALCOHOL_WEEK],
      completions: doneOn("no_alcohol", range(1, 7)),
      week: ALCOHOL_WEEK,
      lastDay: day(7),
    };

    expect(
      shadowChanges({
        ...base,
        quests: [programQuestBuilder("no_alcohol", { status: "paused", statusSince: day(7) })],
        vices: ["alcohol"],
      }),
    ).toEqual([]);
    expect(shadowChanges({ ...base, quests: [programQuestBuilder("no_alcohol")], vices: ["porn"] })).toEqual(
      [],
    );
  });

  it("VS-R10: graduação esconde a mudança de estágio", () => {
    const changes = alcoholChanges(range(1, 7), 1);
    const result = (graduated: QuestId[]): WeekReviewResult => ({
      weekNumber: 1,
      done: 7,
      scheduled: 7,
      quests: [],
      statusChanges: graduated.map((questId) => ({ questId, status: "graduated", date: day(7) })),
      nextWeek: null,
      suggestion: null,
      xp: [],
      addedQuests: [],
    });

    expect(visibleShadowChanges(changes, result(["no_alcohol"]))).toEqual([]);
    expect(visibleShadowChanges(changes, result(["reading"]))).toEqual(changes);
  });
});
