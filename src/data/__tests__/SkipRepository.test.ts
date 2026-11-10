import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import { type SkipQuestInput, SkipRepository } from "@/data/repositories/SkipRepository";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-09T20:00:00.000Z");
const LATER = new Date("2026-11-09T21:00:00.000Z");
const DAY = "2026-11-09";

describe("SkipRepository", () => {
  let db: DbAdapter;
  let repo: SkipRepository;
  let programId: number;

  const skipInput = (overrides: Partial<SkipQuestInput> = {}): SkipQuestInput => ({
    programId,
    questId: "water",
    date: DAY,
    reason: "no_time",
    ...overrides,
  });

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new SkipRepository(db);
  });

  it("pular grava a quest do dia com o motivo", async () => {
    expect(await repo.skip(skipInput(), NOW)).toBe(true);

    expect(await repo.listOn(programId, DAY)).toEqual([
      {
        id: expect.any(Number),
        programId,
        questId: "water",
        date: DAY,
        reason: "no_time",
        createdAt: "2026-11-09T20:00:00.000Z",
      },
    ]);
  });

  it("pular sem motivo grava NULL", async () => {
    await repo.skip(skipInput({ reason: null }), NOW);

    expect(await db.get("SELECT reason FROM skips")).toEqual({ reason: null });
    expect((await repo.listOn(programId, DAY))[0]?.reason).toBeNull();
  });

  it("pular de novo troca o motivo sem duplicar a linha", async () => {
    await repo.skip(skipInput(), NOW);

    expect(await repo.skip(skipInput({ reason: "away" }), LATER)).toBe(true);
    expect(await countRows(db, "skips")).toBe(1);
    expect((await repo.listOn(programId, DAY))[0]?.reason).toBe("away");
  });

  it("pular quest concluída não grava e devolve false", async () => {
    await new CompletionRepository(db).complete(
      { programId, questId: "water", date: DAY, minimal: false, questXp: [], dayXp: [] },
      NOW,
    );

    expect(await repo.skip(skipInput(), NOW)).toBe(false);
    expect(await countRows(db, "skips")).toBe(0);
  });

  it("desfazer o pulo apaga a linha; sem pulo devolve false", async () => {
    await repo.skip(skipInput(), NOW);

    expect(await repo.unskip(programId, "water", DAY)).toBe(true);
    expect(await countRows(db, "skips")).toBe(0);
    expect(await repo.unskip(programId, "water", DAY)).toBe(false);
  });

  it("listOn devolve só os pulos do programa no dia", async () => {
    const other = await seedProgram(db, "2026-09-01");
    await repo.skip(skipInput(), NOW);
    await repo.skip(skipInput({ questId: "reading", reason: "other" }), NOW);
    await repo.skip(skipInput({ date: "2026-11-10" }), NOW);
    await repo.skip(skipInput({ programId: other }), NOW);

    expect((await repo.listOn(programId, DAY)).map(({ questId }) => questId)).toEqual(["water", "reading"]);
  });

  it("falha na escrita lança DB_WRITE_FAILED", async () => {
    await db.exec("DROP TABLE skips");

    await expect(repo.skip(skipInput(), NOW)).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
    await expect(repo.unskip(programId, "water", DAY)).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
  });
});
