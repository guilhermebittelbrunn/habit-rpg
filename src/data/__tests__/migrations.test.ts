import { describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import { getSchemaVersion, runMigrations } from "@/data/db";
import { MIGRATIONS } from "@/data/migrations";
import type { Migration } from "@/data/migrations/types";
import { createMemoryAdapter } from "./memoryAdapter";
import { seedProgram } from "./programSeed";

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
    await runMigrations(db, MIGRATIONS.slice(0, 2));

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

  it("a 0004 acrescenta o contrato de streak ao programa e status, data do status e origem às quests", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const programs = await db.all<{ name: string; notnull: number; dflt_value: string | null }>(
      "PRAGMA table_info(programs)",
    );
    const quests = await db.all<{ name: string; notnull: number; dflt_value: string | null }>(
      "PRAGMA table_info(quests_state)",
    );

    expect(programs.find((c) => c.name === "streak_contract")).toMatchObject({
      notnull: 0,
      dflt_value: null,
    });
    expect(
      quests
        .filter((c) => ["status", "status_since", "origin"].includes(c.name))
        .map(({ name, notnull, dflt_value }) => ({ name, notnull, dflt_value })),
    ).toEqual([
      { name: "status", notnull: 1, dflt_value: "'active'" },
      { name: "status_since", notnull: 0, dflt_value: null },
      { name: "origin", notnull: 1, dflt_value: "'plan'" },
    ]);
  });

  it("cria a tabela completions com uma conclusão por quest e dia", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(completions)");

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "quest_id",
      "date",
      "minimal",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id"]);
    expect(await foreignKeys(db, "completions")).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "completions")).toEqual([["program_id", "quest_id", "date"]]);
    expect(await indexNames(db, "completions")).toContain("completions_program_date");
  });

  it("cria a tabela weekly_reviews com notas opcionais e uma linha por quest e semana", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(weekly_reviews)");

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "week_number",
      "quest_id",
      "done",
      "scheduled",
      "automaticity",
      "liking",
      "outcome",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual([
      "id",
      "automaticity",
      "liking",
    ]);
    expect(await foreignKeys(db, "weekly_reviews")).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "weekly_reviews")).toEqual([["program_id", "week_number", "quest_id"]]);
  });

  it("cria a tabela checkins com um check-in por dia", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; pk: number }>(
      "PRAGMA table_info(checkins)",
    );

    expect(columns.map((c) => c.name)).toEqual(["date", "energy", "updated_at"]);
    expect(columns.every((c) => c.notnull === 1)).toBe(true);
    expect(columns.find((c) => c.name === "date")?.pk).toBe(1);
  });

  it("cria o xp_ledger com o XP da conclusão preso a ela e os índices de uma vez só", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(xp_ledger)");
    const indexes = await db.all<{ name: string; unique: number; partial: number }>(
      "PRAGMA index_list(xp_ledger)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "kind",
      "amount",
      "date",
      "quest_id",
      "completion_id",
      "week_number",
      "streak_days",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual([
      "id",
      "quest_id",
      "completion_id",
      "week_number",
      "streak_days",
    ]);
    expect(await foreignKeys(db, "xp_ledger")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
        expect.objectContaining({ table: "completions", from: "completion_id", on_delete: "CASCADE" }),
      ]),
    );
    expect(
      indexes
        .filter((index) => index.unique === 1 && index.partial === 1)
        .map((index) => index.name)
        .sort(),
    ).toEqual([
      "xp_ledger_once_per_completion",
      "xp_ledger_once_per_day",
      "xp_ledger_once_per_graduation",
      "xp_ledger_once_per_milestone",
      "xp_ledger_once_per_week",
    ]);
    expect(indexes.map((index) => index.name)).toContain("xp_ledger_program_date");
  });

  it("aplica a 0004 sobre um banco na versão 3 sem perder o programa e marca as quests como ativas do plano", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 3));
    await db.run("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)", [
      "language",
      "en",
      "2026-11-01T09:00:00.000Z",
    ]);
    const { lastInsertRowId: answersId } = await db.run(
      "INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)",
      [1, "{}", "2026-11-01T09:00:00.000Z"],
    );
    const { lastInsertRowId: profileId } = await db.run(
      `INSERT INTO profiles (answers_id, pillar_body, pillar_mind, pillar_rest, pillar_fuel, pillar_drive,
        pillar_connection, pillar_purpose, focus, reset_type, attribute_con, attribute_foc, attribute_dis,
        attribute_str, attribute_wis, baseline, created_at)
        VALUES (?, 60, 60, 60, 60, 45, 60, 60, 'drive', 'challenger', 50, 46, 48, 50, 50, NULL, ?)`,
      [answersId, "2026-11-01T09:00:00.000Z"],
    );
    const { lastInsertRowId: programId } = await db.run(
      `INSERT INTO programs (profile_id, start_date, end_date, dose_level, created_at)
        VALUES (?, '2026-11-09', '2027-01-13', 2, '2026-11-09T10:00:00.000Z')`,
      [profileId],
    );
    await db.run(
      `INSERT INTO quests_state (program_id, quest_id, anchor, goal, substitute, start_date)
        VALUES (?, 'water', 'wake_up', '{"kind":"amount","unit":"liters","start":2,"target":2}', NULL, '2026-11-09')`,
      [programId],
    );

    const version = await runMigrations(db, MIGRATIONS.slice(0, 4));

    expect(version).toBe(4);
    expect(await db.get("SELECT value FROM settings WHERE key = ?", ["language"])).toEqual({ value: "en" });
    expect(await db.get("SELECT start_date, dose_level, streak_contract FROM programs")).toEqual({
      start_date: "2026-11-09",
      dose_level: 2,
      streak_contract: null,
    });
    expect(await db.get("SELECT quest_id, status, status_since, origin FROM quests_state")).toEqual({
      quest_id: "water",
      status: "active",
      status_since: null,
      origin: "plan",
    });
  });

  it("a 0005 acrescenta is_draft à answers com default 0", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; dflt_value: string | null }>(
      "PRAGMA table_info(answers)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "questionnaire_version",
      "payload",
      "created_at",
      "is_draft",
    ]);
    expect(columns.find((c) => c.name === "is_draft")).toMatchObject({ notnull: 1, dflt_value: "0" });
  });

  it("o índice da 0005 aceita uma resposta final ao lado do rascunho e recusa um segundo rascunho", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);
    const insert =
      "INSERT INTO answers (questionnaire_version, payload, created_at, is_draft) VALUES (1, '{}', ?, ?)";

    await db.run(insert, ["2026-11-09T10:00:00.000Z", 0]);
    await db.run(insert, ["2026-11-09T10:00:00.000Z", 0]);
    await db.run(insert, ["2026-11-09T10:00:00.000Z", 1]);

    await expect(db.run(insert, ["2026-11-09T10:05:00.000Z", 1])).rejects.toThrow();
    const indexes = await db.all<{ name: string; unique: number; partial: number }>(
      "PRAGMA index_list(answers)",
    );
    expect(indexes).toContainEqual(
      expect.objectContaining({ name: "answers_single_draft", unique: 1, partial: 1 }),
    );
  });

  it("aplica a 0005 sobre um banco na versão 4 e marca as respostas existentes como finais", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 4));
    await db.run("INSERT INTO answers (questionnaire_version, payload, created_at) VALUES (?, ?, ?)", [
      1,
      '{"A1":"neutral"}',
      "2026-11-01T09:00:00.000Z",
    ]);
    const programId = await seedProgram(db);

    const version = await runMigrations(db, MIGRATIONS.slice(0, 5));

    expect(version).toBe(5);
    expect(await db.all("SELECT payload, is_draft FROM answers ORDER BY id")).toEqual([
      { payload: '{"A1":"neutral"}', is_draft: 0 },
      { payload: "{}", is_draft: 0 },
    ]);
    expect(
      await db.get("SELECT COUNT(*) AS total FROM quests_state WHERE program_id = ?", [programId]),
    ).toEqual({
      total: 2,
    });
  });
  it("a 0006 cria a tabela skips com motivo opcional e um pulo por quest e dia", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number }>("PRAGMA table_info(skips)");

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "quest_id",
      "date",
      "reason",
      "created_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id", "reason"]);
    expect(await foreignKeys(db, "skips")).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "skips")).toEqual([["program_id", "quest_id", "date"]]);
    expect(await indexNames(db, "skips")).toContain("skips_program_date");
  });

  it("aplica a 0006 sobre um banco na versão 5 com programa gravado sem mexer nele", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 5));
    const programId = await seedProgram(db);
    await db.run(
      "INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (?, 'water', '2026-11-09', 0, ?)",
      [programId, "2026-11-09T20:00:00.000Z"],
    );

    const version = await runMigrations(db, MIGRATIONS.slice(0, 6));

    expect(version).toBe(6);
    expect(
      await db.get("SELECT COUNT(*) AS total FROM quests_state WHERE program_id = ?", [programId]),
    ).toEqual({
      total: 2,
    });
    expect(await db.get("SELECT COUNT(*) AS total FROM completions")).toEqual({ total: 1 });
    expect(await db.get("SELECT COUNT(*) AS total FROM skips")).toEqual({ total: 0 });
  });

  it("a 0007 acrescenta ao programa a data da assinatura do compromisso, anulável", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; type: string }>(
      "PRAGMA table_info(programs)",
    );

    expect(columns.find((column) => column.name === "commitment_signed_at")).toMatchObject({
      type: "TEXT",
      notnull: 0,
    });
  });

  it("aplica a 0007 sobre um banco na versão 6 e mantém o programa com a assinatura em NULL", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 6));
    const programId = await seedProgram(db);
    await db.run("UPDATE programs SET streak_contract = 14 WHERE id = ?", [programId]);

    const version = await runMigrations(db, MIGRATIONS.slice(0, 7));

    expect(version).toBe(7);
    expect(
      await db.get(
        "SELECT start_date, end_date, streak_contract, commitment_signed_at FROM programs WHERE id = ?",
        [programId],
      ),
    ).toEqual({
      start_date: "2026-11-09",
      end_date: "2027-01-13",
      streak_contract: 14,
      commitment_signed_at: null,
    });
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: 2 });
  });

  it("apagar o programa leva os pulos junto", async () => {
    const db = createMemoryAdapter();
    await db.exec("PRAGMA foreign_keys = ON");
    await runMigrations(db);
    const programId = await seedProgram(db);
    await db.run(
      "INSERT INTO skips (program_id, quest_id, date, reason, created_at) VALUES (?, 'water', '2026-11-09', NULL, ?)",
      [programId, "2026-11-09T20:00:00.000Z"],
    );

    await db.run("DELETE FROM programs WHERE id = ?", [programId]);

    expect(await db.get("SELECT COUNT(*) AS total FROM skips")).toEqual({ total: 0 });
  });

  it("a 0008 cria a tabela quest_amounts com uma quantidade por quest e dia", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; type: string; dflt_value: string | null }>(
      "PRAGMA table_info(quest_amounts)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "quest_id",
      "date",
      "amount_milli",
      "updated_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual(["id"]);
    expect(columns.find((c) => c.name === "amount_milli")).toMatchObject({
      type: "INTEGER",
      dflt_value: "0",
    });
    expect(await foreignKeys(db, "quest_amounts")).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "quest_amounts")).toEqual([["program_id", "quest_id", "date"]]);
    expect(await indexNames(db, "quest_amounts")).toContain("quest_amounts_program_date");
  });

  it("aplica a 0008 sobre um banco na versão 7 com programa gravado sem mexer nele", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 7));
    const programId = await seedProgram(db);
    await db.run(
      "INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (?, 'water', '2026-11-09', 0, ?)",
      [programId, "2026-11-09T20:00:00.000Z"],
    );
    const before = await db.all("SELECT * FROM completions");

    const version = await runMigrations(db, MIGRATIONS.slice(0, 8));

    expect(version).toBe(8);
    expect(await db.all("SELECT * FROM completions")).toEqual(before);
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: 2 });
    expect(await db.get("SELECT COUNT(*) AS total FROM quest_amounts")).toEqual({ total: 0 });
  });

  it("apagar o programa leva as quantidades junto", async () => {
    const db = createMemoryAdapter();
    await db.exec("PRAGMA foreign_keys = ON");
    await runMigrations(db);
    const programId = await seedProgram(db);
    await db.run(
      "INSERT INTO quest_amounts (program_id, quest_id, date, amount_milli, updated_at) VALUES (?, 'water', '2026-11-09', 750, ?)",
      [programId, "2026-11-09T20:00:00.000Z"],
    );

    await db.run("DELETE FROM programs WHERE id = ?", [programId]);

    expect(await db.get("SELECT COUNT(*) AS total FROM quest_amounts")).toEqual({ total: 0 });
  });

  it("a 0009 acrescenta ao programa a última tela de fase vista, anulável", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; type: string }>(
      "PRAGMA table_info(programs)",
    );

    expect(columns.find((column) => column.name === "phase_shown")).toMatchObject({
      type: "TEXT",
      notnull: 0,
    });
  });

  it("aplica a 0009 sobre um banco na versão 8 e mantém o programa com a fase vista em NULL", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 8));
    const programId = await seedProgram(db);
    await db.run("UPDATE programs SET streak_contract = 30, commitment_signed_at = ? WHERE id = ?", [
      "2026-11-09T10:00:00.000Z",
      programId,
    ]);

    const version = await runMigrations(db, MIGRATIONS.slice(0, 9));

    expect(version).toBe(9);
    expect(
      await db.get(
        "SELECT start_date, streak_contract, commitment_signed_at, phase_shown FROM programs WHERE id = ?",
        [programId],
      ),
    ).toEqual({
      start_date: "2026-11-09",
      streak_contract: 30,
      commitment_signed_at: "2026-11-09T10:00:00.000Z",
      phase_shown: null,
    });
    expect(await db.get("SELECT COUNT(*) AS total FROM quests_state")).toEqual({ total: 2 });
  });

  it("a 0010 cria a tabela quest_sessions com um registro por quest e dia", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);

    const columns = await db.all<{ name: string; notnull: number; type: string }>(
      "PRAGMA table_info(quest_sessions)",
    );

    expect(columns.map((c) => c.name)).toEqual([
      "id",
      "program_id",
      "quest_id",
      "date",
      "minutes",
      "speed_deci_kmh",
      "distance_m",
      "updated_at",
    ]);
    expect(columns.filter((c) => c.notnull === 0).map((c) => c.name)).toEqual([
      "id",
      "minutes",
      "speed_deci_kmh",
      "distance_m",
    ]);
    expect(await foreignKeys(db, "quest_sessions")).toEqual([
      expect.objectContaining({ table: "programs", from: "program_id", on_delete: "CASCADE" }),
    ]);
    expect(await uniqueColumns(db, "quest_sessions")).toEqual([["program_id", "quest_id", "date"]]);
    expect(await indexNames(db, "quest_sessions")).toContain("quest_sessions_program_date");
  });

  it("o CHECK da 0010 recusa tempo sem velocidade e as duas formas juntas", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db);
    const programId = await seedProgram(db);
    const insert = (date: string, minutes: number | null, speed: number | null, distance: number | null) =>
      db.run(
        `INSERT INTO quest_sessions (program_id, quest_id, date, minutes, speed_deci_kmh, distance_m, updated_at)
          VALUES (?, 'treadmill', ?, ?, ?, ?, ?)`,
        [programId, date, minutes, speed, distance, "2026-11-09T20:00:00.000Z"],
      );

    await expect(insert("2026-11-09", 20, null, null)).rejects.toThrow();
    await expect(insert("2026-11-09", 20, 45, 1500)).rejects.toThrow();
    await expect(insert("2026-11-09", null, null, null)).rejects.toThrow();
    await expect(insert("2026-11-09", null, 45, 1500)).rejects.toThrow();
    await insert("2026-11-09", 15, 45, null);
    await insert("2026-11-10", null, null, 2000);
    expect(await db.get("SELECT COUNT(*) AS total FROM quest_sessions")).toEqual({ total: 2 });
  });

  it("aplica a 0010 sobre um banco na versão 9 com programa gravado sem mexer nele", async () => {
    const db = createMemoryAdapter();
    await runMigrations(db, MIGRATIONS.slice(0, 9));
    const programId = await seedProgram(db);
    await db.run(
      "INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (?, 'water', '2026-11-09', 0, ?)",
      [programId, "2026-11-09T20:00:00.000Z"],
    );
    await db.run(
      "INSERT INTO quest_amounts (program_id, quest_id, date, amount_milli, updated_at) VALUES (?, 'water', '2026-11-09', 750, ?)",
      [programId, "2026-11-09T20:00:00.000Z"],
    );
    const before = {
      programs: await db.all("SELECT * FROM programs"),
      completions: await db.all("SELECT * FROM completions"),
      amounts: await db.all("SELECT * FROM quest_amounts"),
    };

    const version = await runMigrations(db, MIGRATIONS.slice(0, 10));

    expect(version).toBe(10);
    expect({
      programs: await db.all("SELECT * FROM programs"),
      completions: await db.all("SELECT * FROM completions"),
      amounts: await db.all("SELECT * FROM quest_amounts"),
    }).toEqual(before);
    expect(await db.get("SELECT COUNT(*) AS total FROM quest_sessions")).toEqual({ total: 0 });
  });

  it("apagar o programa leva os registros de sessão junto", async () => {
    const db = createMemoryAdapter();
    await db.exec("PRAGMA foreign_keys = ON");
    await runMigrations(db);
    const programId = await seedProgram(db);
    await db.run(
      `INSERT INTO quest_sessions (program_id, quest_id, date, minutes, speed_deci_kmh, distance_m, updated_at)
        VALUES (?, 'treadmill', '2026-11-09', NULL, NULL, 2000, ?)`,
      [programId, "2026-11-09T20:00:00.000Z"],
    );

    await db.run("DELETE FROM programs WHERE id = ?", [programId]);

    expect(await db.get("SELECT COUNT(*) AS total FROM quest_sessions")).toEqual({ total: 0 });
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

function foreignKeys(db: DbAdapter, table: string) {
  return db.all<{ table: string; from: string; on_delete: string }>(`PRAGMA foreign_key_list(${table})`);
}

async function indexNames(db: DbAdapter, table: string): Promise<string[]> {
  return (await db.all<{ name: string }>(`PRAGMA index_list(${table})`)).map((index) => index.name);
}
