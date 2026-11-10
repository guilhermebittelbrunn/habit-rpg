import { describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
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

    const version = await runMigrations(db, MIGRATIONS.slice(0, 2));

    expect(version).toBe(2);
    expect(await db.get("SELECT value FROM settings WHERE key = ?", ["language"])).toEqual({ value: "en" });
    expect(await db.get("SELECT name FROM sqlite_master WHERE name = ?", ["profiles"])).toEqual({
      name: "profiles",
    });
  });

  it("cria a tabela programs com perfil, início, Dia 66, nível de dose e created_at", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 3));

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(programs)");
    const foreignKeys = await db.all<{ table: string; from: string; on_delete: string }>(
      "PRAGMA foreign_key_list(programs)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "profile_id",
      "start_date",
      "end_date",
      "dose_level",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id"]);
    expect(foreignKeys).toEqual([
      expect.objectContaining({ table: "profiles", from: "profile_id", on_delete: "CASCADE" }),
    ]);
    expect(
      await db.get("SELECT name FROM sqlite_master WHERE type = 'index' AND name = ?", [
        "programs_profile_id",
      ]),
    ).toEqual({
      name: "programs_profile_id",
    });
  });

  it("cria a tabela quests_state com substituto opcional e uma quest por programa", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 3));

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(quests_state)");
    const foreignKeys = await db.all<{ table: string; from: string; on_delete: string }>(
      "PRAGMA foreign_key_list(quests_state)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "quest_id",
      "anchor",
      "goal",
      "substitute",
      "start_date",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id", "substitute"]);
    expect(foreignKeys).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "quests_state")).toEqual([["program_id", "quest_id"]]);
  });

  it("cria a tabela plan_weeks com uma linha por semana do programa", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 3));

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(plan_weeks)");
    const foreignKeys = await db.all<{ table: string; from: string; on_delete: string }>(
      "PRAGMA foreign_key_list(plan_weeks)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "week_number",
      "start_date",
      "items",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id"]);
    expect(foreignKeys).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "plan_weeks")).toEqual([["program_id", "week_number"]]);
  });

  it("aplica a 0003 sobre um banco que já estava na versão 2 sem perder respostas e perfis", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 2));
    await db.run("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)", [
      "language",
      "en",
      "2026-11-01T09:00:00.000Z",
    ]);
    const { lastInsertRowId: answersId } = await db.run(
      "INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)",
      [1, "{}", "2026-11-01T09:00:00.000Z"],
    );
    await db.run(
      `INSERT INTO profiles (answers_id, pillar_body, pillar_mind, pillar_rest, pillar_fuel, pillar_drive,
        pillar_connection, pillar_purpose, focus, reset_type, attribute_con, attribute_foc, attribute_dis,
        attribute_str, attribute_wis, baseline, created_at)
        VALUES (?, 60, 60, 60, 60, 45, 60, 60, 'drive', 'challenger', 50, 46, 48, 50, 50, NULL, ?)`,
      [answersId, "2026-11-01T09:00:00.000Z"],
    );

    const version = await runMigrations(db, MIGRATIONS.slice(0, 3));

    expect(version).toBe(3);
    expect(await db.get("SELECT value FROM settings WHERE key = ?", ["language"])).toEqual({ value: "en" });
    expect(await db.get("SELECT COUNT(*) AS total FROM answers")).toEqual({ total: 1 });
    expect(await db.get("SELECT focus, pillar_drive FROM profiles")).toEqual({
      focus: "drive",
      pillar_drive: 45,
    });
    expect(await db.get("SELECT COUNT(*) AS total FROM programs")).toEqual({ total: 0 });
  });
});

async function uniqueColumns(db: DbAdapter, table: string): Promise<string[][]> {
  const indexes = await db.all<{ name: string; unique: number; origin: string }>(
    `PRAGMA index_list(${table})`,
  );
  const constraints = indexes.filter((index) => index.unique === 1 && index.origin === "u");
  return Promise.all(
    constraints.map(async (index) =>
      (await db.all<{ name: string }>(`PRAGMA index_info(${index.name})`)).map((column) => column.name),
    ),
  );
}
