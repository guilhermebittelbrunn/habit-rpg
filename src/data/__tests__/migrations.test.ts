import { describe, expect, it } from "vitest";
import { getSchemaVersion, runMigrations } from "@/data/db";
import { MIGRATIONS } from "@/data/migrations";
import type { Migration } from "@/data/migrations/types";
import { createMemoryAdapter } from "./memoryAdapter";

describe("runMigrations", () => {
  it("aplica todas as migrations a partir de um banco vazio", async () => {
    const db = createMemoryAdapter();

    const version = await runMigrations(db);

    expect(version).toBe(MIGRATIONS.length);
    expect(await getSchemaVersion(db)).toBe(MIGRATIONS.length);
  });

  it("não faz nada quando o banco já está na última versão", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);
    let called = false;
    const extra: Migration = {
      version: 1,
      name: "already-applied",
      up: async () => {
        called = true;
      },
    };

    const version = await runMigrations(db, [...MIGRATIONS, extra]);

    expect(version).toBe(MIGRATIONS.length);
    expect(called).toBe(false);
  });

  it("desfaz a migration que falha, mantém o user_version e lança DB_MIGRATION_FAILED", async () => {
    const db = createMemoryAdapter();
    const broken: Migration = {
      version: 1,
      name: "broken",
      up: async (tx) => {
        await tx.exec("CREATE TABLE half_done (id INTEGER PRIMARY KEY)");
        await tx.exec("THIS IS NOT SQL");
      },
    };

    await expect(runMigrations(db, [broken])).rejects.toMatchObject({ code: "DB_MIGRATION_FAILED" });

    expect(await getSchemaVersion(db)).toBe(0);
    expect(await db.get("SELECT name FROM sqlite_master WHERE name = ?", ["half_done"])).toBeNull();
  });

  it("numera as migrations de 1 a n sem buracos", () => {
    expect(MIGRATIONS.map((m) => m.version)).toEqual(MIGRATIONS.map((_, index) => index + 1));
  });

  it("cria a tabela settings com key, value e updated_at", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; pk: number }>(
      "PRAGMA table_info(settings)",
    );

    expect(columns.map((c) => c.name)).toEqual(["key", "value", "updated_at"]);
    expect(columns.every((c) => c.notnull === 1)).toBe(true);
    expect(columns.find((c) => c.name === "key")?.pk).toBe(1);
  });

  it("cria a tabela answers com versão do questionário, payload e created_at", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; pk: number }>("PRAGMA table_info(answers)");

    expect(columns.map((c) => c.name)).toEqual(["id", "questionnaire_version", "payload", "created_at"]);
    expect(columns.filter((c) => c.name !== "id").every((c) => c.notnull === 1)).toBe(true);
    expect(columns.find((c) => c.name === "id")?.pk).toBe(1);
  });

  it("cria a tabela profiles com os 7 pilares, foco, tipo, 5 atributos e baseline opcional", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(profiles)");
    const foreignKeys = await db.all<{ table: string; from: string; on_delete: string }>(
      "PRAGMA foreign_key_list(profiles)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "answers_id",
      "pillar_body",
      "pillar_mind",
      "pillar_rest",
      "pillar_fuel",
      "pillar_drive",
      "pillar_connection",
      "pillar_purpose",
      "focus",
      "reset_type",
      "attribute_con",
      "attribute_foc",
      "attribute_dis",
      "attribute_str",
      "attribute_wis",
      "baseline",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id", "baseline"]);
    expect(foreignKeys).toEqual([
      expect.objectContaining({ table: "answers", from: "answers_id", on_delete: "CASCADE" }),
    ]);
  });

  it("aplica a 0002 sobre um banco que já estava na versão 1 sem perder os ajustes", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 1));
    await db.run("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)", [
      "language",
      "en",
      "2026-11-01T09:00:00.000Z",
    ]);

    const version = await runMigrations(db);

    expect(version).toBe(2);
    expect(await db.get("SELECT value FROM settings WHERE key = ?", ["language"])).toEqual({ value: "en" });
    expect(await db.get("SELECT name FROM sqlite_master WHERE name = ?", ["profiles"])).toEqual({
      name: "profiles",
    });
  });
});
