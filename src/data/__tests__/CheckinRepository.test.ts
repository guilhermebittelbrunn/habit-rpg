import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { CheckinRepository } from "@/data/repositories/CheckinRepository";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows } from "./programSeed";

const MORNING = new Date("2026-11-09T07:00:00.000Z");
const EVENING = new Date("2026-11-09T21:00:00.000Z");

describe("CheckinRepository", () => {
  let db: DbAdapter;
  let repo: CheckinRepository;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    repo = new CheckinRepository(db);
  });

  it("devolve null no dia sem check-in", async () => {
    expect(await repo.get("2026-11-09")).toBeNull();
  });

  it("grava a energia do dia", async () => {
    await repo.save("2026-11-09", "low", MORNING);

    expect(await repo.get("2026-11-09")).toBe("low");
  });

  it("responder de novo no mesmo dia troca a energia sem criar outra linha", async () => {
    await repo.save("2026-11-09", "low", MORNING);
    await repo.save("2026-11-09", "high", EVENING);

    expect(await repo.get("2026-11-09")).toBe("high");
    expect(await countRows(db, "checkins")).toBe(1);
    expect(await db.get("SELECT updated_at FROM checkins")).toEqual({ updated_at: EVENING.toISOString() });
  });

  it("lista os check-ins de um intervalo em ordem de data", async () => {
    await repo.save("2026-11-12", "normal", MORNING);
    await repo.save("2026-11-09", "low", MORNING);
    await repo.save("2026-11-20", "high", MORNING);

    expect(await repo.listBetween("2026-11-09", "2026-11-15")).toEqual([
      { date: "2026-11-09", energy: "low" },
      { date: "2026-11-12", energy: "normal" },
    ]);
  });
});
