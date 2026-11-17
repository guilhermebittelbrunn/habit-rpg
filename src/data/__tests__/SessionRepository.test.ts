import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { isSessionRowShape, rowToSessionRecord, sessionColumns } from "@/data/mappers/sessionMapper";
import { SessionRepository } from "@/data/repositories/SessionRepository";
import type { SessionEntry } from "@/engine/types";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-09T20:00:00.000Z");
const LATER = new Date("2026-11-09T21:00:00.000Z");
const DAY = "2026-11-09";
const NEXT_DAY = "2026-11-10";
const TIME_SPEED: SessionEntry = { kind: "time_speed", minutes: 20, speedKmh: 4.5 };
const DISTANCE: SessionEntry = { kind: "distance", distanceKm: 2.35 };

describe("SessionRepository", () => {
  let db: DbAdapter;
  let repo: SessionRepository;
  let programId: number;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    programId = await seedProgram(db);
    repo = new SessionRepository(db);
  });

  it("set cria o registro do dia", async () => {
    await repo.set({ programId, questId: "treadmill", date: DAY, entry: TIME_SPEED }, NOW);

    expect(await repo.listOn(programId, DAY)).toEqual([
      { questId: "treadmill", date: DAY, entry: TIME_SPEED },
    ]);
    expect(
      await db.all("SELECT minutes, speed_deci_kmh, distance_m, updated_at FROM quest_sessions"),
    ).toEqual([
      { minutes: 20, speed_deci_kmh: 45, distance_m: null, updated_at: "2026-11-09T20:00:00.000Z" },
    ]);
  });

  it("set de novo no mesmo dia troca o registro e a forma sem criar outra linha", async () => {
    await repo.set({ programId, questId: "treadmill", date: DAY, entry: TIME_SPEED }, NOW);
    await repo.set({ programId, questId: "treadmill", date: DAY, entry: DISTANCE }, LATER);

    expect(await repo.listOn(programId, DAY)).toEqual([{ questId: "treadmill", date: DAY, entry: DISTANCE }]);
    expect(await countRows(db, "quest_sessions")).toBe(1);
    expect(
      await db.get("SELECT minutes, speed_deci_kmh, distance_m, updated_at FROM quest_sessions"),
    ).toEqual({
      minutes: null,
      speed_deci_kmh: null,
      distance_m: 2350,
      updated_at: "2026-11-09T21:00:00.000Z",
    });
  });

  it("listOn devolve só o dia e o programa pedidos", async () => {
    const otherProgram = await seedProgram(db, "2026-09-01");
    await repo.set({ programId, questId: "treadmill", date: DAY, entry: TIME_SPEED }, NOW);
    await repo.set({ programId, questId: "treadmill", date: NEXT_DAY, entry: DISTANCE }, NOW);
    await repo.set({ programId: otherProgram, questId: "treadmill", date: DAY, entry: DISTANCE }, NOW);

    expect(await repo.listOn(programId, DAY)).toEqual([
      { questId: "treadmill", date: DAY, entry: TIME_SPEED },
    ]);
    expect(await repo.listOn(programId, "2026-11-11")).toEqual([]);
  });

  it("falha ao gravar lança DB_WRITE_FAILED", async () => {
    await db.exec("DROP TABLE quest_sessions");

    await expect(
      repo.set({ programId, questId: "treadmill", date: DAY, entry: TIME_SPEED }, NOW),
    ).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });
  });
});

describe("sessionMapper", () => {
  it("grava 4,5 km/h como 45 e 2,35 km como 2350 e lê de volta", () => {
    expect(sessionColumns(TIME_SPEED)).toEqual([20, 45, null]);
    expect(sessionColumns(DISTANCE)).toEqual([null, null, 2350]);
    expect(sessionColumns({ kind: "time_speed", minutes: 12, speedKmh: 5.1 })).toEqual([12, 51, null]);
    expect(
      rowToSessionRecord({
        quest_id: "treadmill",
        date: DAY,
        minutes: 20,
        speed_deci_kmh: 45,
        distance_m: null,
      }),
    ).toEqual({ questId: "treadmill", date: DAY, entry: TIME_SPEED });
    expect(
      rowToSessionRecord({
        quest_id: "treadmill",
        date: DAY,
        minutes: null,
        speed_deci_kmh: null,
        distance_m: 2350,
      }),
    ).toEqual({ questId: "treadmill", date: DAY, entry: DISTANCE });
  });

  it("a forma da linha segue a mesma regra do CHECK da tabela", () => {
    expect(isSessionRowShape({ minutes: 20, speed_deci_kmh: 45, distance_m: null })).toBe(true);
    expect(isSessionRowShape({ minutes: null, speed_deci_kmh: null, distance_m: 2350 })).toBe(true);
    expect(isSessionRowShape({ minutes: 20, speed_deci_kmh: null, distance_m: null })).toBe(false);
    expect(isSessionRowShape({ minutes: 20, speed_deci_kmh: 45, distance_m: 2350 })).toBe(false);
    expect(isSessionRowShape({ minutes: null, speed_deci_kmh: null, distance_m: null })).toBe(false);
  });
});
