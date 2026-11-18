import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { LAST_STORY_CHAPTER, PROGRAM_DAYS } from "@/engine/constants";
import { lastWeekNumber, nextCycle, pendingReview, storyChapter } from "@/engine/progression";
import { type ProgramInfo, STORY_CHAPTERS } from "@/engine/types";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const START = "2026-01-05";

const PROGRAM: ProgramInfo = {
  startDate: START,
  endDate: addDays(START, PROGRAM_DAYS - 1),
  doseLevel: 2,
  streakContract: null,
};

describe("capítulos da história", () => {
  it("CH-R1: a revisão da semana N abre o capítulo N", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(storyChapter)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("CH-R2: há um capítulo por semana do programa de 66 dias", () => {
    expect(lastWeekNumber(PROGRAM)).toBe(LAST_STORY_CHAPTER);
    expect(STORY_CHAPTERS).toHaveLength(LAST_STORY_CHAPTER);
    expect(STORY_CHAPTERS[STORY_CHAPTERS.length - 1]).toBe(LAST_STORY_CHAPTER);
  });

  it("CH-R3: a última semana do programa cai no último capítulo", () => {
    expect(storyChapter(lastWeekNumber(PROGRAM))).toBe(LAST_STORY_CHAPTER);
  });

  it("CH-R4: o ciclo seguinte recomeça no capítulo 1", () => {
    expect(storyChapter(LAST_STORY_CHAPTER)).toBe(10);
    expect(storyChapter(1)).toBe(1);
  });

  it("CH-G1: semana fora da faixa cai no capítulo mais próximo", () => {
    expect([0, -3, 11, 2.5, Number.NaN].map(storyChapter)).toEqual([1, 1, 10, 2, 1]);
  });
});

describe("capítulo da revisão pendente", () => {
  const water = weekItemBuilder("water");
  const firstCycle = programInfoBuilder();
  const firstCycleState = {
    program: firstCycle,
    weeks: [weekPlanBuilder(1, [water])],
    quests: [programQuestBuilder("water")],
  };

  function chapterOnDay(dayOffset: number): number | null {
    const pending = pendingReview({
      ...firstCycleState,
      today: addDays(firstCycle.startDate, dayOffset),
      lastReviewedWeek: null,
    });
    return pending === null ? null : storyChapter(pending.weekNumber);
  }

  it("CH-R1: no Dia 1 + 7·N a revisão pendente abre o capítulo N", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].map((week) => chapterOnDay(week * 7))).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ]);
  });

  it("CH-R3: a revisão que fecha os 66 dias, no dia seguinte ao Dia 66, abre o capítulo 10", () => {
    expect(chapterOnDay(PROGRAM_DAYS - 1)).toBe(9);
    expect(chapterOnDay(PROGRAM_DAYS)).toBe(LAST_STORY_CHAPTER);
  });

  it("CH-R4: a primeira revisão do ciclo seguinte abre o capítulo 1, não o 11", () => {
    const next = nextCycle({ ...firstCycleState, startDate: addDays(firstCycle.startDate, PROGRAM_DAYS) });
    const pending = pendingReview({
      program: next.program,
      weeks: [next.week],
      quests: next.quests,
      today: addDays(next.program.startDate, 7),
      lastReviewedWeek: null,
    });

    expect(pending?.weekNumber).toBe(1);
    expect(storyChapter(pending?.weekNumber ?? Number.NaN)).toBe(1);
  });
});
