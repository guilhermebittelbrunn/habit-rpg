import { beforeEach, describe, expect, it } from "vitest";
import type { DbAdapter } from "@/data/adapter";
import {
  BACKUP_TABLE_NAMES,
  BACKUP_TABLES,
  CURRENT_SCHEMA_VERSION,
  parseBackup,
  serializeBackup,
} from "@/data/backup";
import { runMigrations } from "@/data/db";
import { AmountRepository } from "@/data/repositories/AmountRepository";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { BackupRepository } from "@/data/repositories/BackupRepository";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { SessionRepository } from "@/data/repositories/SessionRepository";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { answersBuilder } from "@/engine/__tests__/fixtures/builders";
import { nextCycle } from "@/engine/progression";
import { deriveSignals } from "@/engine/questionnaire";
import type { WeekReviewResult } from "@/engine/types";
import { programSummary } from "@/engine/xp";
import { backupDocumentFixture, backupTablesFixture } from "./backupFixtures";
import { createMemoryAdapter } from "./memoryAdapter";
import { countRows, SEED_CREATED_AT, seedProgram } from "./programSeed";

const NOW = new Date("2026-11-12T18:00:00.000Z");
const TODAY = "2026-11-12";

async function seedHistory(db: DbAdapter): Promise<number> {
  const programId = await seedProgram(db);
  const days = ["2026-11-09", "2026-11-10", "2026-11-11"];
  for (const questId of ["water", "reading"]) {
    for (const date of days) {
      const { lastInsertRowId: completionId } = await db.run(
        "INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (?, ?, ?, 0, ?)",
        [programId, questId, date, SEED_CREATED_AT],
      );
      await db.run(
        `INSERT INTO xp_ledger (program_id, kind, amount, date, quest_id, completion_id, created_at)
          VALUES (?, 'quest', 25, ?, ?, ?, ?)`,
        [programId, date, questId, completionId, SEED_CREATED_AT],
      );
    }
  }
  await db.run("INSERT INTO checkins (date, energy, updated_at) VALUES ('2026-11-10', 'high', ?)", [
    SEED_CREATED_AT,
  ]);
  await db.run(
    "INSERT INTO skips (program_id, quest_id, date, reason, created_at) VALUES (?, 'reading', '2026-11-09', 'away', ?)",
    [programId, SEED_CREATED_AT],
  );
  const settings = new SettingsRepository(db);
  await settings.set(SETTINGS_KEYS.language, "en", NOW);
  await settings.set(SETTINGS_KEYS.anchorTimes, '{"wake_up":"07:15"}', NOW);
  return programId;
}

async function counts(db: DbAdapter): Promise<Record<string, number>> {
  const result: Record<string, number> = {};
  for (const table of BACKUP_TABLE_NAMES) result[table] = await countRows(db, table);
  return result;
}

/** Day N, level and XP and the overall streak of the latest program, as Today's header shows them. */
async function headerOf(db: DbAdapter) {
  const programs = new ProgramRepository(db);
  const program = await programs.getLatest();
  if (!program) return null;
  const [quests, weeks, completions, totalXp] = await Promise.all([
    programs.getQuestStates(program.id),
    programs.getWeeks(program.id),
    new CompletionRepository(db).listBetween(program.id, program.startDate, program.endDate),
    new XpRepository(db).total(),
  ]);
  return programSummary({ program, quests, weeks, completions, today: TODAY, totalXp });
}

const WEEK_1_REVIEW: WeekReviewResult = {
  weekNumber: 1,
  done: 9,
  scheduled: 12,
  quests: [
    {
      questId: "water",
      done: 6,
      scheduled: 7,
      rate: 6 / 7,
      automaticity: 5,
      liking: 4,
      outcome: "advance",
      sleepLimited: false,
      suggestsNewQuest: false,
      askToChange: false,
      swapOptions: [],
    },
  ],
  statusChanges: [],
  nextWeek: {
    weekNumber: 2,
    startDate: "2026-11-16",
    items: [
      { questId: "water", goal: 2, frequency: 7, days: [0, 1, 2, 3, 4, 5, 6], flexible: false, rampSteps: 1 },
      { questId: "reading", goal: 5, frequency: 5, days: [0, 1, 2, 4, 5], flexible: false, rampSteps: 0 },
    ],
  },
  suggestion: null,
  xp: [{ kind: "week", amount: 100, date: "2026-11-15", questId: null, weekNumber: 1, streakDays: null }],
  addedQuests: [],
};

describe("BackupRepository", () => {
  let db: DbAdapter;
  let repo: BackupRepository;

  beforeEach(async () => {
    db = createMemoryAdapter();
    await runMigrations(db);
    repo = new BackupRepository(db);
  });

  describe("export", () => {
    it("grava a versão do schema e o instante recebido", async () => {
      const document = await repo.export(NOW);

      expect(document.format).toBe("habit-rpg-backup");
      expect(document.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(document.exportedAt).toBe(NOW.toISOString());
    });

    it("exporta todas as tabelas sem o rascunho", async () => {
      await seedHistory(db);
      await new AnswersRepository(db).saveDraft({ A1: "neutral" }, NOW);

      const { tables } = await repo.export(NOW);

      expect(Object.keys(tables)).toEqual([...BACKUP_TABLE_NAMES]);
      expect(tables.answers).toHaveLength(1);
      expect(tables.answers.every((row) => row.is_draft === 0)).toBe(true);
      expect(tables.completions).toHaveLength(6);
      expect(tables.xp_ledger).toHaveLength(6);
      expect(tables.checkins).toHaveLength(1);
      expect(tables.skips).toHaveLength(1);
      expect(tables.quests_state).toHaveLength(2);
    });

    it("exporta só idioma e horários dos ajustes", async () => {
      await seedHistory(db);
      await new SettingsRepository(db).set(SETTINGS_KEYS.lastBackupAt, NOW.toISOString(), NOW);

      const { tables } = await repo.export(NOW);

      expect(tables.settings.map((row) => row.key)).toEqual(["anchor_times", "language"]);
    });

    it("o dia do convite ao check-in não entra no backup", async () => {
      await seedHistory(db);
      await new SettingsRepository(db).set(SETTINGS_KEYS.checkinPromptedOn, TODAY, NOW);

      const { tables } = await repo.export(NOW);

      expect(tables.settings.map((row) => row.key)).toEqual(["anchor_times", "language"]);
    });

    it("as marcas das celebrações já mostradas não entram no backup", async () => {
      await seedHistory(db);
      const settings = new SettingsRepository(db);
      await settings.set(SETTINGS_KEYS.dayCompleteShownOn, TODAY, NOW);
      await settings.set(SETTINGS_KEYS.levelUpShown, "8", NOW);
      await settings.set(SETTINGS_KEYS.streakMilestoneShownOn, TODAY, NOW);

      const { tables } = await repo.export(NOW);

      expect(tables.settings.map((row) => row.key)).toEqual(["anchor_times", "language"]);
    });

    it("o que o app exporta passa na validação do import", async () => {
      await seedHistory(db);

      const text = serializeBackup(await repo.export(NOW));

      expect(parseBackup(text).tables).toEqual(await repo.read());
    });
  });

  describe("replaceAll", () => {
    it("exportar, apagar tudo e importar devolve o mesmo banco", async () => {
      await seedHistory(db);
      const before = await repo.read();
      const text = serializeBackup(await repo.export(NOW));

      await repo.eraseAll();
      await repo.replaceAll(parseBackup(text), NOW);

      expect(await repo.read()).toEqual(before);
    });

    it("uma semana gravada pela revisão semanal volta igual pelo backup", async () => {
      const programId = await seedHistory(db);
      await new ReviewRepository(db).save({ programId, result: WEEK_1_REVIEW }, NOW);
      const before = await repo.read();
      const text = serializeBackup(await repo.export(NOW));

      await repo.eraseAll();
      await repo.replaceAll(parseBackup(text), NOW);

      expect(before.plan_weeks).toHaveLength(2);
      expect(await repo.read()).toEqual(before);
      expect((await new ProgramRepository(db).getWeeks(programId)).map((week) => week.weekNumber)).toEqual([
        1, 2,
      ]);
    });

    it("o ciclo seguinte, com quest que começou antes do programa, volta igual pelo backup", async () => {
      const fromProgramId = await seedHistory(db);
      const programs = new ProgramRepository(db);
      const [program, quests, weeks] = await Promise.all([
        programs.getLatest(),
        programs.getQuestStates(fromProgramId),
        programs.getWeeks(fromProgramId),
      ]);
      if (!program) throw new Error("no program");
      const cycle = nextCycle({ program, quests, weeks, startDate: "2027-01-14" });
      const { programId } = await programs.createNextCycle({ fromProgramId, cycle }, NOW);
      const before = await repo.read();
      const text = serializeBackup(await repo.export(NOW));

      await repo.eraseAll();
      await repo.replaceAll(parseBackup(text), NOW);

      expect(before.programs).toHaveLength(2);
      expect(await repo.read()).toEqual(before);
      expect((await programs.getQuestStates(programId)).map((quest) => quest.startDate)).toEqual([
        "2026-11-09",
        "2026-11-09",
      ]);
    });

    it("devolve o mesmo Dia N, XP e sequência", async () => {
      await seedHistory(db);
      const header = await headerOf(db);
      const text = serializeBackup(await repo.export(NOW));

      await repo.eraseAll();
      expect(await headerOf(db)).toBeNull();
      await repo.replaceAll(parseBackup(text), NOW);

      expect(header).toMatchObject({ dayNumber: 4, overallStreak: 3, level: { levelXp: 150 } });
      expect(await headerOf(db)).toEqual(header);
    });

    it("troca o conteúdo atual pelo do arquivo, rascunho incluído", async () => {
      await seedHistory(db);
      await new AnswersRepository(db).saveDraft({ A1: "neutral" }, NOW);

      await repo.replaceAll(backupDocumentFixture(), NOW);

      expect(await repo.read()).toEqual(backupTablesFixture());
      expect(await new AnswersRepository(db).getDraft()).toBeNull();
      expect(await new SettingsRepository(db).get(SETTINGS_KEYS.language)).toBe("en");
    });

    it("com keepLanguage, o idioma do aparelho fica e o do arquivo é ignorado", async () => {
      await seedHistory(db);
      await new SettingsRepository(db).set(SETTINGS_KEYS.language, "pt-BR", NOW);

      await repo.replaceAll(backupDocumentFixture(), NOW, { keepLanguage: true });

      const settings = new SettingsRepository(db);
      expect(await settings.get(SETTINGS_KEYS.language)).toBe("pt-BR");
      expect(await settings.get(SETTINGS_KEYS.anchorTimes)).toBe('{"wake_up":"06:45"}');
      const { settings: _fileSettings, ...fileTables } = backupTablesFixture();
      const { settings: _deviceSettings, ...deviceTables } = await repo.read();
      expect(deviceTables).toEqual(fileTables);
    });

    it("com keepLanguage e sem idioma gravado, nenhuma linha de idioma é criada", async () => {
      await repo.replaceAll(backupDocumentFixture(), NOW, { keepLanguage: true });

      expect(await new SettingsRepository(db).get(SETTINGS_KEYS.language)).toBeNull();
      expect(await countRows(db, "settings")).toBe(2);
    });

    it("backup da versão 1 do questionário importa e devolve as respostas em lista", async () => {
      const tables = backupTablesFixture();
      const [first, latest] = tables.answers;
      if (!first || !latest) throw new Error("fixture without answers");
      const v1Payload = {
        A1: "sad",
        A2: ["discipline", "mental"],
        C1: "stress",
        C2: "phone",
        D1: "porn",
        F1: "read_more",
      };
      const answers = [first, { ...latest, questionnaire_version: 1, payload: JSON.stringify(v1Payload) }];
      const document = backupDocumentFixture({ ...tables, answers });

      await repo.replaceAll(parseBackup(serializeBackup(document)), NOW);
      const stored = await new AnswersRepository(db).getLatest();

      expect(stored?.questionnaireVersion).toBe(1);
      expect(stored?.answers).toMatchObject({
        C1: ["stress"],
        C2: ["phone"],
        D1: ["porn"],
        F1: ["read_more"],
      });
    });

    it("WA-R9: backup da versão 4 com S12 seg, qua e sex volta com os mesmos dias, sem virar os 7", async () => {
      const tables = backupTablesFixture();
      const [first, latest] = tables.answers;
      if (!first || !latest) throw new Error("fixture without answers");
      const v4Payload = answersBuilder({ S12: ["fri", "mon", "wed"] });
      const answers = [first, { ...latest, questionnaire_version: 4, payload: JSON.stringify(v4Payload) }];
      const document = backupDocumentFixture({ ...tables, answers });

      await repo.replaceAll(parseBackup(serializeBackup(document)), NOW);
      const stored = await new AnswersRepository(db).getLatest();
      if (!stored) throw new Error("no answers");

      expect(stored.questionnaireVersion).toBe(4);
      expect(stored.answers.S12).toEqual(["fri", "mon", "wed"]);
      expect(deriveSignals(stored.answers).availableWeekdays).toEqual([1, 3, 5]);
    });

    it("WA-R13: backup da versão 4 com S12 vazia importa, mas a resposta não vira sinal", async () => {
      const tables = backupTablesFixture();
      const [first, latest] = tables.answers;
      if (!first || !latest) throw new Error("fixture without answers");
      const answers = [
        first,
        { ...latest, questionnaire_version: 4, payload: JSON.stringify(answersBuilder({ S12: [] })) },
      ];
      const document = backupDocumentFixture({ ...tables, answers });

      await repo.replaceAll(parseBackup(serializeBackup(document)), NOW);
      const stored = await new AnswersRepository(db).getLatest();
      if (!stored) throw new Error("no answers");

      expect(() => deriveSignals(stored.answers)).toThrow(
        expect.objectContaining({ code: "INVALID_ANSWERS" }),
      );
    });

    it("backup com baseline sem fonte importa e o perfil é lido como simulado", async () => {
      const tables = backupTablesFixture();
      const legacy = { avgDailySteps: 9000, workoutsPerWeek: 3, avgSleepHours: 7.5 };
      const profiles = tables.profiles.map((row) => ({ ...row, baseline: JSON.stringify(legacy) }));
      const document = backupDocumentFixture({ ...tables, profiles });

      await repo.replaceAll(parseBackup(serializeBackup(document)), NOW);

      expect(await new ProfileRepository(db).getLatest()).toMatchObject({
        baseline: legacy,
        healthSource: "simulated",
      });
    });

    it("a fonte do baseline sobrevive a exportar e importar de novo em outro aparelho", async () => {
      const tables = backupTablesFixture();
      const measured = { avgDailySteps: 9000, workoutsPerWeek: 3, avgSleepHours: 7.5 };
      const profiles = tables.profiles.map((row) => ({
        ...row,
        baseline: JSON.stringify({ ...measured, source: "appleHealth" }),
      }));
      await repo.replaceAll(
        parseBackup(serializeBackup(backupDocumentFixture({ ...tables, profiles }))),
        NOW,
      );
      const exported = serializeBackup(await repo.export(NOW));

      const other = createMemoryAdapter();
      await runMigrations(other);
      await new BackupRepository(other).replaceAll(parseBackup(exported), NOW);

      expect(await new ProfileRepository(other).getLatest()).toMatchObject({
        baseline: measured,
        healthSource: "appleHealth",
      });
    });

    it("importar apaga as marcas das celebrações já mostradas", async () => {
      const settings = new SettingsRepository(db);
      await settings.set(SETTINGS_KEYS.dayCompleteShownOn, TODAY, NOW);
      await settings.set(SETTINGS_KEYS.levelUpShown, "8", NOW);
      await settings.set(SETTINGS_KEYS.streakMilestoneShownOn, TODAY, NOW);

      await repo.replaceAll(backupDocumentFixture(), NOW);

      expect(await settings.get(SETTINGS_KEYS.dayCompleteShownOn)).toBeNull();
      expect(await settings.get(SETTINGS_KEYS.levelUpShown)).toBeNull();
      expect(await settings.get(SETTINGS_KEYS.streakMilestoneShownOn)).toBeNull();
    });

    it("backup da versão 6 importa com o programa sem compromisso assinado", async () => {
      const document = JSON.parse(serializeBackup(backupDocumentFixture()));
      document.schemaVersion = 6;
      for (const program of document.tables.programs) delete program.commitment_signed_at;
      delete document.tables.quest_amounts;

      await repo.replaceAll(parseBackup(JSON.stringify(document)), NOW);

      expect(
        await db.all("SELECT id, streak_contract, commitment_signed_at FROM programs ORDER BY id"),
      ).toEqual([
        { id: 1, streak_contract: 14, commitment_signed_at: null },
        { id: 2, streak_contract: null, commitment_signed_at: null },
      ]);
    });

    it("backup da versão 7 importa sem quantidade parcial registrada", async () => {
      const document = JSON.parse(serializeBackup(backupDocumentFixture()));
      document.schemaVersion = 7;
      delete document.tables.quest_amounts;

      await repo.replaceAll(parseBackup(JSON.stringify(document)), NOW);

      expect(await countRows(db, "quest_amounts")).toBe(0);
      expect(await countRows(db, "completions")).toBe(backupTablesFixture().completions.length);
    });

    it("a quantidade parcial do dia volta igual pelo backup", async () => {
      const programId = await seedHistory(db);
      const amounts = new AmountRepository(db);
      await amounts.set({ programId, questId: "water", date: TODAY, amount: 1.25 }, NOW);
      const text = serializeBackup(await repo.export(NOW));

      await repo.eraseAll();
      expect(await amounts.listOn(programId, TODAY)).toEqual([]);
      await repo.replaceAll(parseBackup(text), NOW);

      expect(await amounts.listOn(programId, TODAY)).toEqual([
        { questId: "water", date: TODAY, amount: 1.25 },
      ]);
    });

    it("o registro da sessão do dia volta igual pelo backup, nas duas formas", async () => {
      const programId = await seedHistory(db);
      const sessions = new SessionRepository(db);
      await sessions.set(
        {
          programId,
          questId: "treadmill",
          date: TODAY,
          entry: { kind: "time_speed", minutes: 20, speedKmh: 4.5 },
        },
        NOW,
      );
      await sessions.set(
        {
          programId,
          questId: "treadmill",
          date: "2026-11-11",
          entry: { kind: "distance", distanceKm: 2.35 },
        },
        NOW,
      );
      const text = serializeBackup(await repo.export(NOW));

      await repo.eraseAll();
      expect(await countRows(db, "quest_sessions")).toBe(0);
      await repo.replaceAll(parseBackup(text), NOW);

      expect(await sessions.listOn(programId, TODAY)).toEqual([
        { questId: "treadmill", date: TODAY, entry: { kind: "time_speed", minutes: 20, speedKmh: 4.5 } },
      ]);
      expect(await sessions.listOn(programId, "2026-11-11")).toEqual([
        { questId: "treadmill", date: "2026-11-11", entry: { kind: "distance", distanceKm: 2.35 } },
      ]);
    });

    it("backup da versão 9 importa sem registro de sessão", async () => {
      const document = JSON.parse(serializeBackup(backupDocumentFixture()));
      document.schemaVersion = 9;
      delete document.tables.quest_sessions;

      await repo.replaceAll(parseBackup(JSON.stringify(document)), NOW);

      expect(await countRows(db, "quest_sessions")).toBe(0);
      expect(await countRows(db, "quest_amounts")).toBe(backupTablesFixture().quest_amounts.length);
    });

    it("o compromisso assinado volta igual pelo backup", async () => {
      const programId = await seedHistory(db);
      await new ProgramRepository(db).signContract(programId, 14, new Date("2026-11-09T10:05:00.000Z"));
      const exported = await repo.export(NOW);

      await repo.replaceAll(parseBackup(serializeBackup(exported)), NOW);

      expect(await new ProgramRepository(db).getLatest()).toMatchObject({
        streakContract: 14,
        commitmentSignedAt: "2026-11-09T10:05:00.000Z",
      });
    });

    it("a tela de fase já vista volta igual pelo backup", async () => {
      const programId = await seedHistory(db);
      await new ProgramRepository(db).markPhaseShown(programId, "consolidation");
      const exported = await repo.export(NOW);

      await repo.eraseAll();
      await repo.replaceAll(parseBackup(serializeBackup(exported)), NOW);

      expect((await new ProgramRepository(db).getLatest())?.phaseShown).toBe("consolidation");
    });

    it("backup da versão 8 importa com o programa sem tela de fase vista", async () => {
      const document = JSON.parse(serializeBackup(backupDocumentFixture()));
      document.schemaVersion = 8;
      for (const program of document.tables.programs) delete program.phase_shown;

      await repo.replaceAll(parseBackup(JSON.stringify(document)), NOW);

      expect(await db.all("SELECT id, phase_shown FROM programs ORDER BY id")).toEqual([
        { id: 1, phase_shown: null },
        { id: 2, phase_shown: null },
      ]);
    });

    it("importar grava a data do último backup", async () => {
      await repo.replaceAll(backupDocumentFixture(), NOW);

      expect(await new SettingsRepository(db).get(SETTINGS_KEYS.lastBackupAt)).toBe(NOW.toISOString());
    });

    it("um novo registro depois do import não colide com os ids importados", async () => {
      await repo.replaceAll(backupDocumentFixture(), NOW);

      const { lastInsertRowId } = await db.run(
        "INSERT INTO checkins (date, energy, updated_at) VALUES ('2026-10-12', 'normal', ?)",
        [NOW.toISOString()],
      );
      const completion = await db.run(
        "INSERT INTO completions (program_id, quest_id, date, minimal, created_at) VALUES (2, 'water', '2026-10-12', 0, ?)",
        [NOW.toISOString()],
      );

      expect(lastInsertRowId).toBeGreaterThan(0);
      expect(completion.lastInsertRowId).toBe(5);
    });

    it("falha no meio da gravação desfaz tudo", async () => {
      await seedHistory(db);
      const before = await repo.read();
      const countsBefore = await counts(db);
      await db.exec(
        "CREATE TRIGGER fail_xp BEFORE INSERT ON xp_ledger BEGIN SELECT RAISE(ABORT, 'simulated'); END",
      );

      await expect(repo.replaceAll(backupDocumentFixture(), NOW)).rejects.toMatchObject({
        code: "DB_WRITE_FAILED",
      });

      expect(await repo.read()).toEqual(before);
      expect(await counts(db)).toEqual(countsBefore);
      expect(await new SettingsRepository(db).get(SETTINGS_KEYS.lastBackupAt)).toBeNull();
    });

    it("tabela que falta no banco desfaz tudo", async () => {
      await seedHistory(db);
      const before = await repo.read();
      await db.exec("ALTER TABLE skips RENAME TO skips_off");

      await expect(repo.replaceAll(backupDocumentFixture(), NOW)).rejects.toMatchObject({
        code: "DB_WRITE_FAILED",
      });

      await db.exec("ALTER TABLE skips_off RENAME TO skips");
      expect(await repo.read()).toEqual(before);
    });

    it("import recusado não muda o banco", async () => {
      await seedHistory(db);
      const before = await repo.read();
      const text = serializeBackup(backupDocumentFixture());

      for (const broken of [text.slice(0, 100), JSON.stringify({ format: "other" })]) {
        expect(() => parseBackup(broken)).toThrow();
      }

      expect(await repo.read()).toEqual(before);
    });

    it("documento de outra versão do schema não é gravado", async () => {
      await seedHistory(db);
      const before = await repo.read();

      await expect(
        repo.replaceAll({ ...backupDocumentFixture(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 }, NOW),
      ).rejects.toMatchObject({ code: "BACKUP_INVALID" });

      expect(await repo.read()).toEqual(before);
    });
  });

  describe("eraseAll", () => {
    it("apagar tudo esvazia as tabelas e mantém o idioma", async () => {
      await seedHistory(db);
      await new AnswersRepository(db).saveDraft({ A1: "neutral" }, NOW);
      await new SettingsRepository(db).set(SETTINGS_KEYS.lastBackupAt, NOW.toISOString(), NOW);

      await repo.eraseAll();

      const remaining = await counts(db);
      expect(remaining).toEqual({
        ...Object.fromEntries(BACKUP_TABLE_NAMES.map((t) => [t, 0])),
        settings: 1,
      });
      expect(await new SettingsRepository(db).get(SETTINGS_KEYS.language)).toBe("en");
    });

    it("apagar tudo apaga as marcas das celebrações já mostradas", async () => {
      await seedHistory(db);
      const settings = new SettingsRepository(db);
      await settings.set(SETTINGS_KEYS.dayCompleteShownOn, TODAY, NOW);
      await settings.set(SETTINGS_KEYS.levelUpShown, "8", NOW);
      await settings.set(SETTINGS_KEYS.streakMilestoneShownOn, TODAY, NOW);

      await repo.eraseAll();

      expect(await settings.get(SETTINGS_KEYS.dayCompleteShownOn)).toBeNull();
      expect(await settings.get(SETTINGS_KEYS.levelUpShown)).toBeNull();
      expect(await settings.get(SETTINGS_KEYS.streakMilestoneShownOn)).toBeNull();
    });

    it("falha ao apagar desfaz tudo", async () => {
      await seedHistory(db);
      const countsBefore = await counts(db);
      await db.exec("ALTER TABLE checkins RENAME TO checkins_off");

      await expect(repo.eraseAll()).rejects.toMatchObject({ code: "DB_WRITE_FAILED" });

      await db.exec("ALTER TABLE checkins_off RENAME TO checkins");
      expect(await counts(db)).toEqual(countsBefore);
    });
  });

  describe("deriva do schema", () => {
    it("as colunas de BACKUP_TABLES batem com as tabelas depois de todas as migrations", async () => {
      const schema: Record<string, { name: string; type: string; nullable: boolean }[]> = {};
      for (const spec of BACKUP_TABLES) {
        const info = await db.all<{ name: string; type: string; notnull: number; pk: number }>(
          `PRAGMA table_info(${spec.name})`,
        );
        schema[spec.name] = info
          .map((column) => ({
            name: column.name,
            type: column.type.toLowerCase(),
            nullable: column.notnull === 0 && column.pk === 0,
          }))
          .sort((a, b) => a.name.localeCompare(b.name));
      }
      const declared = Object.fromEntries(
        BACKUP_TABLES.map((spec) => [
          spec.name,
          spec.columns
            .map(({ name, type, nullable }) => ({ name, type, nullable }))
            .sort((a, b) => a.name.localeCompare(b.name)),
        ]),
      );

      expect(declared).toEqual(schema);
    });

    it("toda tabela do banco está no backup", async () => {
      const tables = await db.all<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      );

      expect(tables.map((table) => table.name)).toEqual([...BACKUP_TABLE_NAMES].sort());
    });
  });
});
