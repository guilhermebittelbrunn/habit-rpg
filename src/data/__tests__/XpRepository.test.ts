import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { XpRepository } from "@/data/repositories/XpRepository";
import type { XpKind } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";
import { seedProgram } from "./programSeed";

const CREATED_AT = "2026-11-15T20:00:00.000Z";

describe("XpRepository", () => {
  let db: DbAdapter;
  let repo: XpRepository;
  let programId: number;

  const insert = (
    program: number,
    kind: XpKind,
    amount: number,
    date: string,
    extra: { streakDays?: number; weekNumber?: number } = {},
  ) =>
    db.run(
      `INSERT INTO xp_ledger (program_id, kind, amount, date, week_number, streak_days, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [program, kind, amount, date, extra.weekNumber ?? null, extra.streakDays ?? null, CREATED_AT],
    );

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new XpRepository(db);
  });

  it("o total é 0 sem lançamentos", async () => {
    expect(await repo.total()).toBe(0);
  });

  it("o total soma o livro-razão de todos os programas", async () => {
    const older = await seedProgram(db, "2026-08-01");
    await insert(older, "week", 100, "2026-08-07", { weekNumber: 1 });
    await insert(programId, "full_day", 25, "2026-11-09");
    await insert(programId, "streak_milestone", 50, "2026-11-15", { streakDays: 7 });

    expect(await repo.total()).toBe(175);
  });

  it("lista os lançamentos do programa em ordem de data", async () => {
    await insert(programId, "week", 100, "2026-11-15", { weekNumber: 1 });
    await insert(programId, "full_day", 25, "2026-11-09");

    expect(await repo.listByProgram(programId)).toEqual([
      expect.objectContaining({
        kind: "full_day",
        amount: 25,
        date: "2026-11-09",
        programId,
        completionId: null,
      }),
      expect.objectContaining({ kind: "week", amount: 100, date: "2026-11-15", weekNumber: 1 }),
    ]);
  });

  it("devolve o marco já pago, menos o do próprio dia que está sendo recalculado", async () => {
    await insert(programId, "streak_milestone", 50, "2026-11-15", { streakDays: 7 });

    expect(await repo.paidMilestones(programId, "2026-11-16")).toEqual([7]);
    expect(await repo.paidMilestones(programId, "2026-11-15")).toEqual([]);
  });

  it("o mesmo marco não é pago duas vezes no programa", async () => {
    await insert(programId, "streak_milestone", 50, "2026-11-15", { streakDays: 7 });

    await expect(
      insert(programId, "streak_milestone", 50, "2026-11-20", { streakDays: 7 }),
    ).rejects.toThrow();
  });
  it("paidMilestonesBefore devolve só marcos de dias anteriores", async () => {
    await insert(programId, "streak_milestone", 50, "2026-11-15", { streakDays: 7 });
    await insert(programId, "streak_milestone", 100, "2026-11-22", { streakDays: 14 });

    expect(await repo.paidMilestonesBefore(programId, "2026-11-22")).toEqual([7]);
    expect(await repo.paidMilestonesBefore(programId, "2026-11-15")).toEqual([]);
    expect(await repo.paidMilestonesBefore(programId, "2026-11-23")).toEqual([7, 14]);
  });
});
