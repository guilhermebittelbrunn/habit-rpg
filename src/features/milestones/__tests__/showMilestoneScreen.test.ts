import { beforeEach, describe, expect, it } from "vitest";
import { createMemoryAdapter } from "@/data/__tests__/memoryAdapter";
import { seedProgram } from "@/data/__tests__/programSeed";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { addDays } from "@/engine/calendar";
import type { LocalDate } from "@/engine/types";
import { dueMilestoneScreen, type MilestoneScreenContext } from "../showMilestoneScreen";

const START = "2026-11-09";

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

/** Wraps the adapter so every write fails, like a full disk. */
function failingWrites(db: DbAdapter): DbAdapter {
  return {
    ...db,
    run: async () => {
      throw new Error("disk full");
    },
  };
}

describe("tela de fase devida ao abrir a Hoje", () => {
  let db: DbAdapter;
  let programId: number;
  let context: MilestoneScreenContext;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db, START);
    context = { programId, today: day(22), reviewPending: false };
  });

  const shown = async () => (await new ProgramRepository(db).getLatest())?.phaseShown;

  it("grava a marca antes de devolver a tela da construção", async () => {
    const screen = await dueMilestoneScreen(db, context);

    expect(screen).toMatchObject({
      kind: "phase",
      event: { kind: "phase_change", phase: "building", dayNumber: 22, phaseNumber: 2, phaseCount: 3 },
    });
    expect(await shown()).toBe("building");
  });

  it("segunda chamada no mesmo dia devolve null", async () => {
    await dueMilestoneScreen(db, context);

    expect(await dueMilestoneScreen(db, context)).toBeNull();
    expect(await dueMilestoneScreen(db, { ...context, today: day(30) })).toBeNull();
  });

  it("no Dia 45 abre a consolidação depois da construção", async () => {
    await dueMilestoneScreen(db, context);

    expect(await dueMilestoneScreen(db, { ...context, today: day(45) })).toMatchObject({
      event: { phase: "consolidation" },
    });
    expect(await shown()).toBe("consolidation");
  });

  it("depois do Dia 66, sem revisão pendente, devolve o fim do ciclo e grava after", async () => {
    expect(await dueMilestoneScreen(db, { ...context, today: day(67) })).toEqual({ kind: "cycle_end" });
    expect(await shown()).toBe("after");
  });

  it("com a revisão da semana 10 pendente, o fim do ciclo espera e nada é gravado", async () => {
    expect(await dueMilestoneScreen(db, { ...context, today: day(67), reviewPending: true })).toBeNull();
    expect(await shown()).toBeNull();
  });

  it("na fundação nada abre e nada é gravado", async () => {
    expect(await dueMilestoneScreen(db, { ...context, today: day(10) })).toBeNull();
    expect(await shown()).toBeNull();
  });

  it("programa de outro id não faz nada", async () => {
    expect(await dueMilestoneScreen(db, { ...context, programId: programId + 1 })).toBeNull();
    expect(await shown()).toBeNull();
  });

  it("falha de gravação devolve null em vez de mostrar a tela sem marca", async () => {
    expect(await dueMilestoneScreen(failingWrites(db), context)).toBeNull();
    expect(await shown()).toBeNull();
  });
});
