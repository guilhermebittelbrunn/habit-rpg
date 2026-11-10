import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { type CompleteQuestInput, CompletionRepository } from "@/data/repositories/CompletionRepository";
import type { XpEntry } from "@/engine/types";
import { completionXp } from "@/engine/xp";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-09T20:00:00.000Z");
const DAY = "2026-11-09";
const FULL_DAY: XpEntry = {
  kind: "full_day",
  amount: 25,
  date: DAY,
  questId: null,
  weekNumber: null,
  streakDays: null,
};

describe("CompletionRepository", () => {
  let db: DbAdapter;
  let repo: CompletionRepository;
  let programId: number;

  const completeInput = (overrides: Partial<CompleteQuestInput> = {}): CompleteQuestInput => ({
    programId,
    questId: "water",
    date: DAY,
    minimal: false,
    questXp: completionXp({
      questId: overrides.questId ?? "water",
      date: overrides.date ?? DAY,
      minimal: false,
      minimalPhase: false,
      priorCompletions: 0,
    }),
    dayXp: [],
    ...overrides,
  });

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new CompletionRepository(db);
  });

  it("grava a conclusão e o XP dela numa transação", async () => {
    const { completionId, created } = await repo.complete(completeInput(), NOW);

    expect(created).toBe(true);
    expect(await repo.listBetween(programId, DAY, DAY)).toEqual([
      {
        id: completionId,
        programId,
        questId: "water",
        date: DAY,
        minimal: false,
        createdAt: "2026-11-09T20:00:00.000Z",
      },
    ]);
    expect(await db.all("SELECT kind, amount, quest_id, completion_id FROM xp_ledger ORDER BY id")).toEqual([
      { kind: "quest", amount: 25, quest_id: "water", completion_id: completionId },
      { kind: "start_bonus", amount: 10, quest_id: "water", completion_id: completionId },
    ]);
  });

  it("lê de volta a conclusão mínima como booleano", async () => {
    await repo.complete(completeInput({ minimal: true }), NOW);

    expect((await repo.listBetween(programId, DAY, DAY))[0]?.minimal).toBe(true);
  });

  it("toque repetido não duplica a conclusão nem o XP", async () => {
    const first = await repo.complete(completeInput(), NOW);
    const second = await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);

    expect(second).toEqual({ completionId: first.completionId, created: false });
    expect(await countRows(db, "completions")).toBe(1);
    expect(await countRows(db, "xp_ledger")).toBe(2);
  });

  it("grava o bônus do dia uma vez só, mesmo com várias conclusões no dia", async () => {
    await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);
    await repo.complete(completeInput({ questId: "reading", dayXp: [FULL_DAY] }), NOW);

    expect(await db.all("SELECT kind FROM xp_ledger WHERE kind = 'full_day'")).toEqual([
      { kind: "full_day" },
    ]);
  });

  it("o índice parcial recusa um segundo bônus de dia completo no mesmo dia", async () => {
    const insert = () =>
      db.run(
        `INSERT INTO xp_ledger (program_id, kind, amount, date, created_at)
          VALUES (?, 'full_day', 25, ?, ?)`,
        [programId, DAY, NOW.toISOString()],
      );
    await insert();

    await expect(insert()).rejects.toThrow();
  });

  it("desfazer apaga a conclusão e o XP dela e regrava o XP do dia", async () => {
    await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);

    const undone = await repo.undo({ programId, questId: "water", date: DAY, dayXp: [] }, NOW);

    expect(undone).toBe(true);
    expect(await countRows(db, "completions")).toBe(0);
    expect(await countRows(db, "xp_ledger")).toBe(0);
  });

  it("desfazer uma conclusão mantém o XP das outras do mesmo dia", async () => {
    await repo.complete(completeInput(), NOW);
    await repo.complete(completeInput({ questId: "reading", dayXp: [FULL_DAY] }), NOW);

    await repo.undo({ programId, questId: "reading", date: DAY, dayXp: [] }, NOW);

    expect(await db.all("SELECT kind, quest_id FROM xp_ledger ORDER BY id")).toEqual([
      { kind: "quest", quest_id: "water" },
      { kind: "start_bonus", quest_id: "water" },
    ]);
  });

  it("desfazer o que não foi feito devolve false e não mexe no XP do dia", async () => {
    await repo.complete(completeInput({ dayXp: [FULL_DAY] }), NOW);

    expect(await repo.undo({ programId, questId: "reading", date: DAY, dayXp: [] }, NOW)).toBe(false);
    expect(await countRows(db, "xp_ledger")).toBe(3);
  });

  it("falha no XP desfaz a conclusão e lança DB_WRITE_FAILED", async () => {
    const [questEntry] = completeInput().questXp;
    if (!questEntry) throw new Error("no quest XP");

    await expect(
      repo.complete(completeInput({ questXp: [questEntry, questEntry] }), NOW),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
    expect(await countRows(db, "completions")).toBe(0);
    expect(await countRows(db, "xp_ledger")).toBe(0);
  });

  it("countBefore conta as conclusões anteriores da quest em todos os programas", async () => {
    const otherProgram = await seedProgram(db, "2026-09-01");
    await repo.complete(completeInput({ programId: otherProgram, date: "2026-09-01" }), NOW);
    await repo.complete(completeInput({ date: "2026-11-08" }), NOW);
    await repo.complete(completeInput(), NOW);
    await repo.complete(completeInput({ questId: "reading", date: "2026-11-08" }), NOW);

    expect(await repo.countBefore("water", DAY)).toBe(2);
    expect(await repo.countBefore("water", "2026-11-10")).toBe(3);
  });

  it("listBetween devolve as conclusões do programa no intervalo, em ordem de data", async () => {
    await repo.complete(completeInput({ date: "2026-11-11" }), NOW);
    await repo.complete(completeInput({ date: "2026-11-09" }), NOW);
    await repo.complete(completeInput({ date: "2026-11-20" }), NOW);

    const dates = (await repo.listBetween(programId, "2026-11-09", "2026-11-15")).map(({ date }) => date);

    expect(dates).toEqual(["2026-11-09", "2026-11-11"]);
  });
});
