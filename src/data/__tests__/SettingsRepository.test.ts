import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { runMigrations } from "@/data/db";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { createMemoryAdapter } from "./memoryAdapter";

describe("SettingsRepository", () => {
  let db: DbAdapter;
  let repo: SettingsRepository;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    repo = new SettingsRepository(db);
  });

  it("devolve null para chave ausente", async () => {
    expect(await repo.get("language")).toBeNull();
  });

  it("devolve o valor gravado", async () => {
    await repo.set("language", "en", new Date("2026-11-09T10:00:00.000Z"));

    expect(await repo.get("language")).toBe("en");
  });

  it("sobrescreve o valor e atualiza updated_at com o instante recebido", async () => {
    await repo.set("language", "en", new Date("2026-11-09T10:00:00.000Z"));
    await repo.set("language", "pt-BR", new Date("2026-11-10T08:30:00.000Z"));

    const rows = await db.all<{ value: string; updated_at: string }>(
      "SELECT value, updated_at FROM settings WHERE key = ?",
      ["language"],
    );
    expect(rows).toEqual([{ value: "pt-BR", updated_at: "2026-11-10T08:30:00.000Z" }]);
  });

  it("grava e lê os horários das âncoras", async () => {
    await repo.set(SETTINGS_KEYS.anchorTimes, '{"wake_up":"07:15"}', new Date("2026-11-09T10:00:00.000Z"));

    expect(await repo.get(SETTINGS_KEYS.anchorTimes)).toBe('{"wake_up":"07:15"}');
    expect(await repo.get(SETTINGS_KEYS.language)).toBeNull();
  });

  it("grava e lê a data do último backup sem mexer nos outros ajustes", async () => {
    await repo.set(SETTINGS_KEYS.language, "en", new Date("2026-11-09T10:00:00.000Z"));
    await repo.set(
      SETTINGS_KEYS.lastBackupAt,
      "2026-11-10T08:30:00.000Z",
      new Date("2026-11-10T08:30:00.000Z"),
    );

    expect(await repo.get(SETTINGS_KEYS.lastBackupAt)).toBe("2026-11-10T08:30:00.000Z");
    expect(await repo.get(SETTINGS_KEYS.language)).toBe("en");
  });

  it("grava e lê o dia do convite ao check-in sem mexer nos outros ajustes", async () => {
    await repo.set(SETTINGS_KEYS.language, "en", new Date("2026-11-09T10:00:00.000Z"));
    await repo.set(SETTINGS_KEYS.checkinPromptedOn, "2026-11-10", new Date("2026-11-10T08:30:00.000Z"));
    await repo.set(SETTINGS_KEYS.checkinPromptedOn, "2026-11-11", new Date("2026-11-11T07:00:00.000Z"));

    expect(await repo.get(SETTINGS_KEYS.checkinPromptedOn)).toBe("2026-11-11");
    expect(await repo.get(SETTINGS_KEYS.language)).toBe("en");
  });

  it("grava e lê as marcas das celebrações já mostradas sem mexer nos outros ajustes", async () => {
    await repo.set(SETTINGS_KEYS.language, "en", new Date("2026-11-09T10:00:00.000Z"));
    await repo.set(SETTINGS_KEYS.dayCompleteShownOn, "2026-11-10", new Date("2026-11-10T21:00:00.000Z"));
    await repo.set(SETTINGS_KEYS.levelUpShown, "7", new Date("2026-11-10T21:00:00.000Z"));
    await repo.set(SETTINGS_KEYS.dayCompleteShownOn, "2026-11-11", new Date("2026-11-11T20:00:00.000Z"));
    await repo.set(SETTINGS_KEYS.levelUpShown, "8", new Date("2026-11-11T20:00:00.000Z"));

    expect(await repo.get(SETTINGS_KEYS.dayCompleteShownOn)).toBe("2026-11-11");
    expect(await repo.get(SETTINGS_KEYS.levelUpShown)).toBe("8");
    expect(await repo.get(SETTINGS_KEYS.language)).toBe("en");
  });

  it("lança DB_WRITE_FAILED quando a gravação falha", async () => {
    await db.exec("DROP TABLE settings");

    await expect(repo.set("language", "en", new Date("2026-11-09T10:00:00.000Z"))).rejects.toMatchObject({
      code: "DB_WRITE_FAILED",
    });
  });
});
