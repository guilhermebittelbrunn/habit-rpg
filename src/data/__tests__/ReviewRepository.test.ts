import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { plannerInputBuilder } from "@/engine/__tests__/fixtures/builders";
import { pendingReview, reviewWeek } from "@/engine/progression";
import type { QuestReview, WeekReviewResult } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-15T20:00:00.000Z");

function questReview(overrides: Partial<QuestReview> & Pick<QuestReview, "questId">): QuestReview {
  return {
    done: 7,
    scheduled: 7,
    rate: 1,
    automaticity: 6,
    liking: 4,
    outcome: "advance",
    sleepLimited: false,
    suggestsNewQuest: false,
    askToChange: false,
    swapOptions: [],
    ...overrides,
  };
}

const RESULT: WeekReviewResult = {
  weekNumber: 1,
  done: 10,
  scheduled: 12,
  quests: [
    questReview({ questId: "water" }),
    questReview({
      questId: "reading",
      done: 3,
      scheduled: 5,
      rate: 0.6,
      automaticity: 3,
      liking: 1,
      outcome: "hold",
      swapOptions: ["plan_day", "prepare_tomorrow"],
    }),
  ],
  statusChanges: [{ questId: "reading", status: "removed", date: "2026-11-15" }],
  nextWeek: {
    weekNumber: 2,
    startDate: "2026-11-16",
    items: [
      { questId: "water", goal: 2, frequency: 7, days: [0, 1, 2, 3, 4, 5, 6], flexible: false, rampSteps: 1 },
      { questId: "plan_day", goal: null, frequency: 5, days: [0, 1, 2, 3, 4], flexible: false, rampSteps: 0 },
    ],
  },
  suggestion: null,
  xp: [
    {
      kind: "week",
      amount: 100,
      date: "2026-11-15",
      questId: null,
      weekNumber: 1,
      streakDays: null,
    },
  ],
  addedQuests: [
    {
      questId: "plan_day",
      anchor: "breakfast",
      goal: { kind: "yes_no" },
      substitute: null,
      startDate: "2026-11-16",
      status: "active",
      statusSince: null,
      origin: "swap",
    },
  ],
};

describe("ReviewRepository", () => {
  let db: DbAdapter;
  let repo: ReviewRepository;
  let programs: ProgramRepository;
  let programId: number;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new ReviewRepository(db);
    programs = new ProgramRepository(db);
  });

  it("devolve null quando nenhuma semana foi revisada", async () => {
    expect(await repo.getLastReviewedWeek(programId)).toBeNull();
    expect(await repo.getWeek(programId, 1)).toEqual([]);
  });

  it("grava notas, status, quest nova, semana seguinte e XP numa transação", async () => {
    await repo.save({ programId, result: RESULT }, NOW);

    expect(await repo.getWeek(programId, 1)).toEqual([
      {
        questId: "water",
        weekNumber: 1,
        done: 7,
        scheduled: 7,
        automaticity: 6,
        liking: 4,
        outcome: "advance",
      },
      {
        questId: "reading",
        weekNumber: 1,
        done: 3,
        scheduled: 5,
        automaticity: 3,
        liking: 1,
        outcome: "hold",
      },
    ]);
    expect(await repo.getLastReviewedWeek(programId)).toBe(1);

    const states = await programs.getQuestStates(programId);
    expect(
      states.map(({ questId, status, statusSince, origin, startDate }) => ({
        questId,
        status,
        statusSince,
        origin,
        startDate,
      })),
    ).toEqual([
      { questId: "water", status: "active", statusSince: null, origin: "plan", startDate: "2026-11-09" },
      {
        questId: "reading",
        status: "removed",
        statusSince: "2026-11-15",
        origin: "plan",
        startDate: "2026-11-09",
      },
      { questId: "plan_day", status: "active", statusSince: null, origin: "swap", startDate: "2026-11-16" },
    ]);
    expect(states.find((state) => state.questId === "plan_day")).toMatchObject({
      anchor: "breakfast",
      goal: { kind: "yes_no" },
      substitute: null,
    });

    const week2 = await programs.getWeek(programId, 2);
    expect(week2).toMatchObject({ weekNumber: 2, startDate: "2026-11-16" });
    expect(week2?.items).toEqual(RESULT.nextWeek?.items);

    expect(await db.all("SELECT kind, amount, quest_id, week_number, completion_id FROM xp_ledger")).toEqual([
      { kind: "week", amount: 100, quest_id: null, week_number: 1, completion_id: null },
    ]);
  });

  it("grava a revisão pulada com as notas vazias", async () => {
    const skipped: WeekReviewResult = {
      ...RESULT,
      quests: RESULT.quests.map((review) => ({ ...review, automaticity: null, liking: null })),
    };

    await repo.save({ programId, result: skipped }, NOW);

    expect(
      (await repo.getWeek(programId, 1)).map(({ automaticity, liking }) => ({ automaticity, liking })),
    ).toEqual([
      { automaticity: null, liking: null },
      { automaticity: null, liking: null },
    ]);
  });

  it("revisão da última semana não grava semana seguinte", async () => {
    await repo.save({ programId, result: { ...RESULT, nextWeek: null, addedQuests: [] } }, NOW);

    expect(await programs.getWeeks(programId)).toHaveLength(1);
  });

  it("segunda revisão da mesma semana falha na UNIQUE e não deixa nada", async () => {
    await repo.save({ programId, result: RESULT }, NOW);
    const before = {
      reviews: await countRows(db, "weekly_reviews"),
      states: await countRows(db, "quests_state"),
      weeks: await countRows(db, "plan_weeks"),
      xp: await countRows(db, "xp_ledger"),
    };

    await expect(
      repo.save(
        { programId, result: { ...RESULT, statusChanges: [], addedQuests: [], nextWeek: null } },
        NOW,
      ),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });

    expect({
      reviews: await countRows(db, "weekly_reviews"),
      states: await countRows(db, "quests_state"),
      weeks: await countRows(db, "plan_weeks"),
      xp: await countRows(db, "xp_ledger"),
    }).toEqual(before);
  });

  it("mudança de status de quest que não está ativa desfaz a revisão inteira", async () => {
    await expect(
      repo.save(
        {
          programId,
          result: { ...RESULT, statusChanges: [{ questId: "study", status: "paused", date: "2026-11-15" }] },
        },
        NOW,
      ),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });

    expect(await countRows(db, "weekly_reviews")).toBe(0);
    expect(await countRows(db, "plan_weeks")).toBe(1);
    expect(await countRows(db, "quests_state")).toBe(2);
    expect(await countRows(db, "xp_ledger")).toBe(0);
  });

  it("salvar a revisão da semana 3 montada sobre o plano da semana 1 grava a semana 4", async () => {
    const program = await programs.getLatest();
    if (!program) throw new Error("expected the seeded program");
    const weeks = await programs.getWeeks(programId);
    const quests = await programs.getQuestStates(programId);
    const pending = pendingReview({
      program,
      weeks,
      quests,
      today: "2026-11-30",
      lastReviewedWeek: await repo.getLastReviewedWeek(programId),
    });
    if (!pending) throw new Error("expected a pending review");

    const result = reviewWeek({
      planner: plannerInputBuilder(),
      program,
      week: pending.week,
      quests,
      completions: [],
      notes: {},
      previous: {},
      sleepHours: null,
      sleepSource: null,
    });
    await repo.save({ programId, result }, NOW);

    expect(pending.weekNumber).toBe(3);
    expect((await programs.getWeeks(programId)).map((week) => [week.weekNumber, week.startDate])).toEqual([
      [1, "2026-11-09"],
      [4, "2026-11-30"],
    ]);
    expect(await repo.getLastReviewedWeek(programId)).toBe(3);
    expect((await repo.getWeek(programId, 3)).map((row) => row.questId)).toEqual(["water", "reading"]);
  });

  it("o bônus da semana entra uma vez só por semana", async () => {
    const weekXp = {
      kind: "week" as const,
      amount: 100,
      date: "2026-11-15",
      questId: null,
      weekNumber: 1,
      streakDays: null,
    };

    await expect(
      repo.save({ programId, result: { ...RESULT, xp: [weekXp, weekXp] } }, NOW),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
    expect(await countRows(db, "weekly_reviews")).toBe(0);
  });
});
