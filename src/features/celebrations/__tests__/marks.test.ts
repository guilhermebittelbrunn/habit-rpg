import { describe, expect, it } from "vitest";
import { createMemoryAdapter } from "@/data/__tests__/memoryAdapter";
import { runMigrations } from "@/data/db";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { parseShownDay, parseShownLevel, readMarks, writeMarks } from "../marks";

const NOW = new Date("2026-11-11T20:00:00.000Z");
const NO_MARKS = { dayCompleteOn: null, level: null, streakMilestoneOn: null };

describe("marcas das celebrações já mostradas", () => {
  it("lê o dia gravado", () => {
    expect(parseShownDay("2026-11-11")).toBe("2026-11-11");
  });

  it("dia ausente ou torto vale como nenhum dia mostrado", () => {
    expect([null, "", "ontem", "2026-02-30", "11/11/2026"].map(parseShownDay)).toEqual([
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("lê o nível gravado", () => {
    expect([parseShownLevel("1"), parseShownLevel("8"), parseShownLevel("15")]).toEqual([1, 8, 15]);
  });

  it("nível ausente, zero, negativo, quebrado ou com texto vale como nenhum nível celebrado", () => {
    expect([null, "", "0", "-3", "8.5", "08", "oito", " 8"].map(parseShownLevel)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });
});

describe("leitura e gravação das marcas", () => {
  async function database() {
    const db = createMemoryAdapter();
    await runMigrations(db);
    return db;
  }

  it("sem nada gravado, nenhum dia nem nível foi mostrado", async () => {
    expect(await readMarks(await database())).toEqual(NO_MARKS);
  });

  it("grava o dia e o nível novos e lê de volta", async () => {
    const db = await database();

    await writeMarks(
      db,
      NO_MARKS,
      { dayCompleteOn: "2026-11-11", level: 8, streakMilestoneOn: "2026-11-11" },
      NOW,
    );

    expect(await readMarks(db)).toEqual({
      dayCompleteOn: "2026-11-11",
      level: 8,
      streakMilestoneOn: "2026-11-11",
    });
  });

  it("grava só a marca que mudou", async () => {
    const db = await database();
    const settings = new SettingsRepository(db);
    await settings.set(SETTINGS_KEYS.levelUpShown, "8", new Date("2026-11-10T20:00:00.000Z"));

    await writeMarks(
      db,
      { ...NO_MARKS, level: 8 },
      { ...NO_MARKS, dayCompleteOn: "2026-11-11", level: 8 },
      NOW,
    );

    const rows = await db.all<{ key: string; updated_at: string }>(
      "SELECT key, updated_at FROM settings ORDER BY key",
    );
    expect(rows).toEqual([
      { key: "day_complete_shown_on", updated_at: NOW.toISOString() },
      { key: "level_up_shown", updated_at: "2026-11-10T20:00:00.000Z" },
    ]);
  });

  it("valor torto no banco vale como ausente", async () => {
    const db = await database();
    const settings = new SettingsRepository(db);
    await settings.set(SETTINGS_KEYS.dayCompleteShownOn, "ontem", NOW);
    await settings.set(SETTINGS_KEYS.levelUpShown, "8.5", NOW);
    await settings.set(SETTINGS_KEYS.streakMilestoneShownOn, "2026-02-30", NOW);

    expect(await readMarks(db)).toEqual(NO_MARKS);
  });
});
