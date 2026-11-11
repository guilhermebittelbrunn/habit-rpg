import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryAdapter } from "@/data/__tests__/memoryAdapter";
import { seedProgram } from "@/data/__tests__/programSeed";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import type { QuestId, QuestReview, WeekReviewResult, XpEntry } from "@/engine/types";
import { completionXp } from "@/engine/xp";
import { useCelebrations } from "@/state/celebrations";
import { loadProgramState } from "../../today/loadProgramState";
import { type CompletionCelebrationContext, celebrateCompletion } from "../celebrateCompletion";
import { celebrateReview } from "../celebrateReview";
import { readMarks } from "../marks";

const DAY = "2026-11-09";
const NOW = new Date("2026-11-09T20:00:00.000Z");

const FULL_DAY: XpEntry = {
  kind: "full_day",
  amount: 25,
  date: DAY,
  questId: null,
  weekNumber: null,
  streakDays: null,
};

function questXp(questId: QuestId): XpEntry[] {
  return completionXp({ questId, date: DAY, minimal: false, minimalPhase: false, priorCompletions: 0 });
}

/** Wraps the adapter so every statement matching `pattern` fails, like a broken table. */
function failing(db: DbAdapter, pattern: RegExp): DbAdapter {
  const guard = (sql: string) => {
    if (pattern.test(sql)) throw new Error(`simulated failure: ${sql}`);
  };
  const wrapped: DbAdapter = {
    run: async (sql, params) => {
      guard(sql);
      return db.run(sql, params);
    },
    all: async (sql, params) => {
      guard(sql);
      return db.all(sql, params);
    },
    get: async (sql, params) => {
      guard(sql);
      return db.get(sql, params);
    },
    exec: async (sql) => {
      guard(sql);
      return db.exec(sql);
    },
    transaction: (work) => db.transaction(() => work(wrapped)),
  };
  return wrapped;
}

const queue = () => useCelebrations.getState().queue;

beforeEach(() => {
  useCelebrations.setState({ queue: [] });
});

describe("celebração de uma conclusão já gravada", () => {
  let db: DbAdapter;
  let context: CompletionCelebrationContext;

  /** Water was already done today; reading, the last quest of the day, has just been saved. */
  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    const programId = await seedProgram(db, DAY);
    const completions = new CompletionRepository(db);
    await completions.complete(
      { programId, questId: "water", date: DAY, minimal: false, questXp: questXp("water"), dayXp: [] },
      NOW,
    );
    const before = await loadProgramState(db);
    if (!before) throw new Error("seed without a program");
    await completions.complete(
      {
        programId,
        questId: "reading",
        date: DAY,
        minimal: false,
        questXp: questXp("reading"),
        dayXp: [FULL_DAY],
      },
      NOW,
    );
    context = {
      ...before,
      db,
      now: NOW,
      date: DAY,
      today: DAY,
      questId: "reading",
      minimal: false,
      totalXpBefore: 35,
      delayMs: 700,
    };
  });

  it("a última quest de hoje enfileira o dia completo e grava a marca do dia", async () => {
    await celebrateCompletion(context);

    expect(queue().map((item) => item.event.kind)).toEqual(["day_complete"]);
    expect((await readMarks(db)).dayCompleteOn).toBe(DAY);
  });

  it("falha ao ler as marcas não enfileira nada e não chega a quem concluiu", async () => {
    await expect(
      celebrateCompletion({ ...context, db: failing(db, /FROM settings/) }),
    ).resolves.toBeUndefined();

    expect(queue()).toEqual([]);
  });

  it("falha ao ler o total depois da conclusão não enfileira nada", async () => {
    await expect(
      celebrateCompletion({ ...context, db: failing(db, /SUM\(amount\)/) }),
    ).resolves.toBeUndefined();

    expect(queue()).toEqual([]);
  });

  it("falha ao gravar a marca tira a celebração em vez de mostrá-la sem marca", async () => {
    await expect(
      celebrateCompletion({ ...context, db: failing(db, /INSERT INTO settings/) }),
    ).resolves.toBeUndefined();

    expect(queue()).toEqual([]);
    expect(await readMarks(db)).toEqual({ dayCompleteOn: null, level: null, streakMilestoneOn: null });
  });

  it("a conclusão continua gravada depois da falha da celebração", async () => {
    await celebrateCompletion({ ...context, db: failing(db, /FROM settings/) });

    const after = await loadProgramState(db);
    expect(after?.completions.map((completion) => completion.questId).sort()).toEqual(["reading", "water"]);
  });
});

describe("celebração do marco do contrato", () => {
  /** Contract of 7 signed; reading, the last quest of the day, has just paid the full day and the milestone. */
  async function milestoneContext(): Promise<{ db: DbAdapter; context: CompletionCelebrationContext }> {
    const db = createMemoryAdapter();
    await runMigrations(db);
    const programId = await seedProgram(db, DAY);
    await new ProgramRepository(db).signContract(programId, 7, NOW);
    const completions = new CompletionRepository(db);
    await completions.complete(
      { programId, questId: "water", date: DAY, minimal: false, questXp: questXp("water"), dayXp: [] },
      NOW,
    );
    const before = await loadProgramState(db);
    if (!before) throw new Error("seed without a program");
    await completions.complete(
      {
        programId,
        questId: "reading",
        date: DAY,
        minimal: false,
        questXp: questXp("reading"),
        dayXp: [FULL_DAY, { ...FULL_DAY, kind: "streak_milestone", amount: 50, streakDays: 7 }],
      },
      NOW,
    );
    const context = {
      ...before,
      db,
      now: NOW,
      date: DAY,
      today: DAY,
      questId: "reading" as const,
      minimal: false,
      totalXpBefore: 35,
      delayMs: 700,
    };
    return { db, context };
  }

  it("a conclusão que paga o marco enfileira o marco depois do dia completo e grava a marca", async () => {
    const { db, context } = await milestoneContext();

    await celebrateCompletion(context);

    expect(queue().map((item) => item.event.kind)).toEqual(["day_complete", "streak_milestone"]);
    expect(queue()[1]?.event).toMatchObject({ contract: 7, xp: 50, date: DAY });
    expect((await readMarks(db)).streakMilestoneOn).toBe(DAY);
  });

  it("o marco já mostrado não volta na conclusão seguinte", async () => {
    const { context } = await milestoneContext();
    await celebrateCompletion(context);
    useCelebrations.setState({ queue: [] });

    await celebrateCompletion(context);

    expect(queue()).toEqual([]);
  });
});

describe("celebração de uma revisão já gravada", () => {
  let db: DbAdapter;

  const questReview = (questId: QuestId): QuestReview => ({
    questId,
    outcome: "graduate",
    done: 7,
    scheduled: 7,
    rate: 1,
    automaticity: 9,
    liking: null,
    sleepLimited: false,
    suggestsNewQuest: false,
    askToChange: false,
    swapOptions: [],
  });

  const applied: WeekReviewResult = {
    weekNumber: 4,
    done: 14,
    scheduled: 14,
    quests: [questReview("water")],
    statusChanges: [],
    nextWeek: null,
    suggestion: null,
    xp: [{ kind: "graduation", amount: 200, date: DAY, questId: "water", weekNumber: 4, streakDays: null }],
    addedQuests: [],
  };

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    await seedProgram(db, DAY);
  });

  it("uma quest graduada enfileira o hábito formado na hora", async () => {
    await celebrateReview({ db, now: NOW, applied, completions: [], totalXpBefore: 0 });

    expect(queue().map((item) => item.event.kind)).toEqual(["graduation"]);
  });

  it("falha ao ler as marcas não enfileira nada e não chega a quem confirmou", async () => {
    await expect(
      celebrateReview({
        db: failing(db, /FROM settings/),
        now: NOW,
        applied,
        completions: [],
        totalXpBefore: 0,
      }),
    ).resolves.toBeUndefined();

    expect(queue()).toEqual([]);
  });

  it("falha ao ler o perfil não enfileira nada", async () => {
    await expect(
      celebrateReview({
        db: failing(db, /FROM profiles/),
        now: NOW,
        applied,
        completions: [],
        totalXpBefore: 0,
      }),
    ).resolves.toBeUndefined();

    expect(queue()).toEqual([]);
  });

  it("falha ao gravar a marca do nível tira a celebração", async () => {
    await db.run(
      "INSERT INTO xp_ledger (program_id, kind, amount, date, created_at) VALUES (1, 'week', 1100, ?, ?)",
      [DAY, NOW.toISOString()],
    );

    await expect(
      celebrateReview({
        db: failing(db, /INSERT INTO settings/),
        now: NOW,
        applied,
        completions: [],
        totalXpBefore: 0,
      }),
    ).resolves.toBeUndefined();

    expect(queue()).toEqual([]);
  });
});
