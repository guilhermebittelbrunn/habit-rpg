import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryAdapter } from "@/data/__tests__/memoryAdapter";
import { SEED_CREATED_AT, seedProgram } from "@/data/__tests__/programSeed";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { loadJourney } from "../loadJourney";

const FIRST_START = "2026-11-09";
const FIRST_DAY_30 = "2026-12-08";
const NEXT_START = "2027-01-14";

async function addXp(db: DbAdapter, programId: number, amount: number): Promise<void> {
  await db.run(
    "INSERT INTO xp_ledger (program_id, kind, amount, date, created_at) VALUES (?, 'quest', ?, ?, ?)",
    [programId, amount, FIRST_START, SEED_CREATED_AT],
  );
}

describe("loadJourney", () => {
  let db: DbAdapter;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
  });

  it("sem programa não há jornada", async () => {
    expect(await loadJourney(db, FIRST_DAY_30)).toBeNull();
  });

  it("no Dia 30 do programa o foco é a construção com 9 de 23 dias", async () => {
    await seedProgram(db, FIRST_START);

    const journey = await loadJourney(db, FIRST_DAY_30);

    expect(journey?.day).toEqual({ dayNumber: 30, phase: "building" });
    expect(journey?.view.focus).toMatchObject({ phase: "building", daysIn: 9, days: 23, status: "current" });
    expect(journey?.view.regions.map((region) => region.status)).toEqual(["done", "current", "next"]);
  });

  it("antes do Dia 1 do programa nenhuma região fica em foco", async () => {
    await seedProgram(db, FIRST_START);

    const journey = await loadJourney(db, "2026-11-06");

    expect(journey?.day.dayNumber).toBe(-2);
    expect(journey?.view.focus).toBeNull();
    expect(journey?.view.regions.every((region) => region.status === "next")).toBe(true);
  });

  it("o ciclo seguinte recomeça a jornada na fundação, dia 1 de 21", async () => {
    await seedProgram(db, FIRST_START);
    await seedProgram(db, NEXT_START);

    const journey = await loadJourney(db, NEXT_START);

    expect(journey?.day.dayNumber).toBe(1);
    expect(journey?.view.focus).toMatchObject({ phase: "foundation", daysIn: 1, days: 21 });
    expect(journey?.view.finished).toBe(false);
  });

  it("o retrato do marcador soma o XP de todos os ciclos e troca de faixa no nível 5 (1000 XP)", async () => {
    const first = await seedProgram(db, FIRST_START);
    const next = await seedProgram(db, NEXT_START);
    await addXp(db, first, 600);
    await addXp(db, next, 399);

    expect((await loadJourney(db, NEXT_START))?.tier).toBe(1);

    await addXp(db, next, 1);

    expect((await loadJourney(db, NEXT_START))?.tier).toBe(2);
  });

  it("sem XP o marcador usa o retrato da primeira faixa", async () => {
    await seedProgram(db, FIRST_START);

    expect((await loadJourney(db, FIRST_DAY_30))?.tier).toBe(1);
  });
});
