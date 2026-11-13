import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { amountToMilli, rowToAmountRecord } from "@/data/mappers/amountMapper";
import { AmountRepository } from "@/data/repositories/AmountRepository";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-09T20:00:00.000Z");
const LATER = new Date("2026-11-09T21:00:00.000Z");
const DAY = "2026-11-09";
const NEXT_DAY = "2026-11-10";

describe("AmountRepository", () => {
  let db: DbAdapter;
  let repo: AmountRepository;
  let programId: number;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new AmountRepository(db);
  });

  it("set cria a linha do dia com o total", async () => {
    await repo.set({ programId, questId: "water", date: DAY, amount: 0.25 }, NOW);

    expect(await repo.listOn(programId, DAY)).toEqual([{ questId: "water", date: DAY, amount: 0.25 }]);
    expect(await db.all("SELECT amount_milli, updated_at FROM quest_amounts")).toEqual([
      { amount_milli: 250, updated_at: "2026-11-09T20:00:00.000Z" },
    ]);
  });

  it("set de novo no mesmo dia troca o total sem criar outra linha", async () => {
    await repo.set({ programId, questId: "water", date: DAY, amount: 0.25 }, NOW);
    await repo.set({ programId, questId: "water", date: DAY, amount: 1.75 }, LATER);

    expect(await repo.listOn(programId, DAY)).toEqual([{ questId: "water", date: DAY, amount: 1.75 }]);
    expect(await countRows(db, "quest_amounts")).toBe(1);
    expect(await db.get("SELECT updated_at FROM quest_amounts")).toEqual({
      updated_at: "2026-11-09T21:00:00.000Z",
    });
  });

  it("listOn devolve só o dia e o programa pedidos", async () => {
    const otherProgram = await seedProgram(db, "2026-09-01");
    await repo.set({ programId, questId: "water", date: DAY, amount: 1 }, NOW);
    await repo.set({ programId, questId: "water", date: NEXT_DAY, amount: 2 }, NOW);
    await repo.set({ programId: otherProgram, questId: "water", date: DAY, amount: 0.5 }, NOW);

    expect(await repo.listOn(programId, DAY)).toEqual([{ questId: "water", date: DAY, amount: 1 }]);
    expect(await repo.listOn(programId, "2026-11-11")).toEqual([]);
  });

  it("o total 0 fica gravado como 0", async () => {
    await repo.set({ programId, questId: "water", date: DAY, amount: 0 }, NOW);

    expect(await repo.listOn(programId, DAY)).toEqual([{ questId: "water", date: DAY, amount: 0 }]);
  });

  it("falha ao gravar lança DB_WRITE_FAILED", async () => {
    await db.exec("DROP TABLE quest_amounts");

    await expect(
      repo.set({ programId, questId: "water", date: DAY, amount: 0.25 }, NOW),
    ).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });
  });
});

describe("amountMapper", () => {
  it("grava em milésimos da unidade e lê de volta na unidade", () => {
    expect(amountToMilli(0.25)).toBe(250);
    expect(amountToMilli(2.1)).toBe(2100);
    expect(amountToMilli(0.1 + 0.2)).toBe(300);
    expect(rowToAmountRecord({ quest_id: "water", date: DAY, amount_milli: 1750 })).toEqual({
      questId: "water",
      date: DAY,
      amount: 1.75,
    });
  });
});
