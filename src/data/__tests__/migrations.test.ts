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
});
